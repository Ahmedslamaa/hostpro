import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getAuthFromRequest } from "@/lib/auth-server";
import { checkRateLimit } from "@/lib/ip-rate-limit";

/**
 * Réclamations et avis déposés depuis l'assistant Host Pro.
 * Stockés dans audit_logs (action support.complaint / support.review), rattachés
 * au compte si l'utilisateur est connecté. Route publique, limitée par IP.
 */
const Complaint = z.object({
  kind: z.literal("complaint"),
  category: z.enum(["bug", "sync", "billing", "account", "other"]),
  subject: z.string().trim().min(3).max(120),
  message: z.string().trim().min(10).max(3000),
  email: z.string().trim().email().max(200).optional(),
  page: z.string().max(200).optional(),
});
const Review = z.object({
  kind: z.literal("review"),
  rating: z.number().int().min(1).max(5),
  message: z.string().trim().max(2000).optional().default(""),
  email: z.string().trim().email().max(200).optional(),
  page: z.string().max(200).optional(),
});
const Body = z.discriminatedUnion("kind", [Complaint, Review]);

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? req.headers.get("x-real-ip") ?? "unknown";
  const rl = await checkRateLimit(`support:${ip}`, 6, 60 * 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Trop d'envois. Réessayez dans un moment." }, { status: 429 });
  }

  let parsed;
  try {
    parsed = Body.safeParse(await req.json());
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
  if (!parsed.success) {
    return NextResponse.json({ error: "Merci de compléter correctement le formulaire." }, { status: 400 });
  }
  const data = parsed.data;
  const auth = getAuthFromRequest(req);

  // Sans connexion, un e-mail est nécessaire pour pouvoir répondre.
  if (!auth && !data.email) {
    return NextResponse.json({ error: "Indiquez votre e-mail pour que nous puissions vous répondre." }, { status: 400 });
  }

  const ticket = await db.auditLog.create({
    data: {
      tenant_id: auth?.tenant_id ?? null,
      user_id: auth?.sub ?? null,
      action: data.kind === "complaint" ? "support.complaint" : "support.review",
      resource: "support",
      metadata: JSON.stringify({ ...data, user_email: auth?.email ?? null, status: "new" }),
    },
    select: { id: true },
  });

  const ref = "HP-" + ticket.id.slice(-6).toUpperCase();
  return NextResponse.json({ ok: true, reference: ref }, { status: 201 });
}
