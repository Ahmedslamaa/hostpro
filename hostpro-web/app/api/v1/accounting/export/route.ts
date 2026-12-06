export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireFeature } from "@/lib/api-guard";

function csvEscape(v: unknown): string {
  const s = String(v ?? "");
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export async function GET(req: NextRequest) {
  const guard = await requireFeature(req, "accounting");
  if (guard instanceof NextResponse) return guard;
  const { tenantId } = guard;

  const { searchParams } = req.nextUrl;
  const property_id = searchParams.get("property_id");
  const from = searchParams.get("from"); // YYYY-MM-DD
  const to = searchParams.get("to");

  const [reservations, expenses] = await Promise.all([
    db.reservation.findMany({
      where: {
        tenant_id: tenantId,
        status: { not: "cancelled" },
        ...(property_id ? { property_id } : {}),
        ...(from ? { check_in: { gte: from } } : {}),
        ...(to ? { check_in: { lte: to } } : {}),
      },
      include: { property: { select: { name: true } } },
      orderBy: { check_in: "asc" },
    }),
    db.expense.findMany({
      where: {
        tenant_id: tenantId,
        ...(property_id ? { property_id } : {}),
        ...(from ? { expense_date: { gte: from } } : {}),
        ...(to ? { expense_date: { lte: to } } : {}),
      },
      include: { property: { select: { name: true } } },
      orderBy: { expense_date: "asc" },
    }),
  ]);

  const lines = ["Type;Date;Bien;Libellé;Statut paiement;Montant"];
  for (const r of reservations) {
    lines.push(
      [
        "Revenu", r.check_in, csvEscape(r.property?.name ?? ""),
        csvEscape(`Réservation ${r.guest_name}`), r.payment_status, (r.total_amount ?? 0).toFixed(2),
      ].join(";")
    );
  }
  for (const e of expenses) {
    lines.push(
      ["Dépense", e.expense_date, csvEscape(e.property?.name ?? "Tous biens"), csvEscape(e.label), "-", (-e.amount).toFixed(2)].join(";")
    );
  }

  const csv = "﻿" + lines.join("\n"); // BOM pour compatibilité Excel avec les accents
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="hostpro-comptabilite-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
