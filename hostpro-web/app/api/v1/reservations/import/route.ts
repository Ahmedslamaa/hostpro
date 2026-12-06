export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/api-guard";

const MAX_ROWS = 2000;

/**
 * Import CSV réel — format générique attendu (en-têtes, ordre libre) :
 * guest_name, check_in (YYYY-MM-DD), check_out (YYYY-MM-DD), total_amount (optionnel)
 * Chaque ligne invalide est comptée dans "errors" et ignorée — pas d'échec global.
 */
function parseCsv(text: string): Record<string, string>[] {
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length === 0) return [];
  const sep = lines[0].includes(";") ? ";" : ",";
  const headers = lines[0].split(sep).map((h) => h.trim().toLowerCase());
  return lines.slice(1, MAX_ROWS + 1).map((line) => {
    const cells = line.split(sep);
    const row: Record<string, string> = {};
    headers.forEach((h, i) => (row[h] = (cells[i] ?? "").trim()));
    return row;
  });
}

export async function POST(req: NextRequest) {
  const guard = await requireAuth(req, { minRole: "manager" });
  if (guard instanceof NextResponse) return guard;
  const { tenantId } = guard;

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  const propertyId = form?.get("property_id");
  const platform = (form?.get("platform") as string) || "manual";

  if (!(file instanceof Blob) || typeof propertyId !== "string" || !propertyId) {
    return NextResponse.json({ error: "Fichier CSV et propriété requis" }, { status: 400 });
  }

  // Anti-IDOR : la propriété ciblée doit appartenir au tenant du JWT.
  const property = await db.property.findFirst({ where: { id: propertyId, tenant_id: tenantId } });
  if (!property) return NextResponse.json({ error: "Propriété introuvable" }, { status: 404 });

  const text = await file.text();
  const rows = parseCsv(text);
  if (rows.length === 0) {
    return NextResponse.json({ error: "Fichier CSV vide ou illisible" }, { status: 400 });
  }

  let imported = 0, skipped = 0;
  const errors: string[] = [];

  for (const [i, row] of rows.entries()) {
    const guestName = row.guest_name || row.guest || row.nom;
    const checkIn = row.check_in || row.checkin || row["arrivée"];
    const checkOut = row.check_out || row.checkout || row["départ"];
    const amountRaw = row.total_amount || row.amount || row.montant;

    const dateRe = /^\d{4}-\d{2}-\d{2}$/;
    if (!guestName || !checkIn || !checkOut || !dateRe.test(checkIn) || !dateRe.test(checkOut)) {
      skipped++;
      if (errors.length < 10) errors.push(`Ligne ${i + 2} : données manquantes ou date invalide (attendu YYYY-MM-DD)`);
      continue;
    }
    const nights = Math.round((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000);
    if (nights <= 0) {
      skipped++;
      if (errors.length < 10) errors.push(`Ligne ${i + 2} : check-out doit être après check-in`);
      continue;
    }

    const amount = amountRaw ? parseFloat(amountRaw.replace(",", ".")) : undefined;
    try {
      await db.reservation.create({
        data: {
          tenant_id: tenantId,
          property_id: propertyId,
          guest_name: guestName,
          check_in: checkIn,
          check_out: checkOut,
          nights,
          total_amount: Number.isFinite(amount) ? amount : undefined,
          source: platform,
          status: "confirmed",
        },
      });
      imported++;
    } catch {
      skipped++;
      if (errors.length < 10) errors.push(`Ligne ${i + 2} : échec d'enregistrement`);
    }
  }

  return NextResponse.json({ imported, skipped, totalRows: rows.length, errors });
}
