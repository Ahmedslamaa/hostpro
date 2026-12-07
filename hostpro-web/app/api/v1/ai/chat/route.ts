export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { db } from "@/lib/db";
import { requireFeature } from "@/lib/api-guard";
import { checkRateLimit } from "@/lib/ip-rate-limit";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY ?? "" });

const MAX_MESSAGES = 30;
const MAX_MESSAGE_LENGTH = 4000;
// Limite d'usage par tenant — coûte des tokens réels par appel, pas de quota
// illimité même pour un plan qui a accès à la fonctionnalité.
const DAILY_LIMIT_PER_TENANT = 50;

const SYSTEM_PROMPT = `Tu es l'Assistant IA de HOST PRO, une plateforme professionnelle de gestion locative saisonnière.
Tu aides les hôtes avec :
- La gestion de leurs propriétés (Airbnb, Booking.com, location directe)
- L'optimisation des prix et du taux d'occupation
- La conformité réglementaire (loi Le Meur, DPE, nuitées)
- La rédaction de messages pour les voyageurs
- L'analyse des performances et revenus
- Les tâches de maintenance et ménage

Réponds en français, de façon concise et professionnelle.
Si tu as des données contextuelles sur les propriétés ou réservations de l'utilisateur, utilise-les pour personnaliser ta réponse.`;

export async function POST(req: NextRequest) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { error: "Assistant IA non configuré. Contactez l'administrateur." },
      { status: 503 }
    );
  }

  const guard = await requireFeature(req, "ai_assistant", { write: true });
  if (guard instanceof NextResponse) return guard;
  const { tenantId } = guard;

  const rl = await checkRateLimit(`ai:chat:${tenantId}`, DAILY_LIMIT_PER_TENANT, 24 * 60 * 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Limite quotidienne de l'Assistant IA atteinte (${DAILY_LIMIT_PER_TENANT} messages/jour). Réessayez plus tard.` },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  const { messages, context } = await req.json();

  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return NextResponse.json({ error: "Messages requis" }, { status: 400 });
  }
  if (messages.length > MAX_MESSAGES) {
    return NextResponse.json({ error: `Conversation trop longue (max ${MAX_MESSAGES} messages).` }, { status: 400 });
  }
  for (const m of messages) {
    if (typeof m?.content !== "string" || m.content.length === 0) {
      return NextResponse.json({ error: "Message invalide" }, { status: 400 });
    }
    if (m.content.length > MAX_MESSAGE_LENGTH) {
      return NextResponse.json({ error: `Message trop long (max ${MAX_MESSAGE_LENGTH} caractères).` }, { status: 400 });
    }
  }

  // Récupérer le contexte des propriétés pour enrichir l'IA
  let contextualInfo = "";
  try {
    const [properties, reservations] = await Promise.all([
      db.property.findMany({
        where: { tenant_id: tenantId },
        select: { name: true, city: true, status: true, base_price_night: true },
        take: 10,
      }),
      db.reservation.findMany({
        where: { tenant_id: tenantId, status: { in: ["confirmed", "pending"] } },
        include: { property: { select: { name: true } } },
        take: 5,
        orderBy: { check_in: "asc" },
      }),
    ]);

    if (properties.length > 0) {
      contextualInfo = `\n\nContexte utilisateur :
Propriétés : ${properties.map((p) => `${p.name} (${p.city}, ${p.status}, ${p.base_price_night}€/nuit)`).join(", ")}
Prochaines réservations : ${reservations.slice(0, 3).map((r) => `${r.property.name} - ${r.guest_name} du ${r.check_in} au ${r.check_out}`).join(" | ")}`;
    }
    if (context) contextualInfo += `\n${context}`;
  } catch {
    // Continuer sans contexte si la DB est indisponible
  }

  // Appel Claude avec streaming
  let stream;
  try {
    stream = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      system: SYSTEM_PROMPT + contextualInfo,
      messages: messages.map((m: { role: string; content: string }) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
      stream: true,
    });
  } catch (e) {
    console.error("[ai/chat] Anthropic API error:", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "Service IA temporairement indisponible." }, { status: 502 });
  }

  // Stream SSE vers le client
  const encoder = new TextEncoder();
  const readable = new ReadableStream({
    async start(controller) {
      try {
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text: event.delta.text })}\n\n`));
          }
        }
        controller.enqueue(encoder.encode("data: [DONE]\n\n"));
        controller.close();
      } catch (e) {
        controller.error(e);
      }
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
