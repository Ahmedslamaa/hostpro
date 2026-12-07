export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireFeature } from "@/lib/api-guard";
import { z } from "zod";

const ExpenseSchema = z.object({
  label: z.string().min(1).max(200),
  category: z.string().min(1).max(50).default("other"),
  amount: z.number().positive(),
  expense_date: z.string().min(1),
  property_id: z.string().nullable().optional(),
  notes: z.string().max(2000).optional(),
});

export async function GET(req: NextRequest) {
  const guard = await requireFeature(req, "accounting");
  if (guard instanceof NextResponse) return guard;
  const { tenantId } = guard;

  const { searchParams } = req.nextUrl;
  const property_id = searchParams.get("property_id");

  const expenses = await db.expense.findMany({
    where: { tenant_id: tenantId, ...(property_id ? { property_id } : {}) },
    orderBy: { expense_date: "desc" },
  });
  return NextResponse.json(expenses);
}

export async function POST(req: NextRequest) {
  const guard = await requireFeature(req, "accounting", { minRole: "manager", write: true });
  if (guard instanceof NextResponse) return guard;
  const { tenantId } = guard;

  const raw = await req.json().catch(() => null);
  const parsed = ExpenseSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation échouée", details: parsed.error.errors }, { status: 400 });
  }
  const body = parsed.data;

  if (body.property_id) {
    // Anti-IDOR : la propriété ciblée doit appartenir au tenant du JWT.
    const property = await db.property.findFirst({ where: { id: body.property_id, tenant_id: tenantId } });
    if (!property) return NextResponse.json({ error: "Propriété introuvable" }, { status: 404 });
  }

  const expense = await db.expense.create({
    data: {
      tenant_id: tenantId,
      property_id: body.property_id ?? null,
      label: body.label,
      category: body.category,
      amount: body.amount,
      expense_date: body.expense_date,
      notes: body.notes,
    },
  });
  return NextResponse.json(expense, { status: 201 });
}
