export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthFromRequest, getTenantId } from "@/lib/auth-server";
import { isR2Configured, deleteFromR2, r2KeyFromUrl } from "@/lib/r2";
import { unlink } from "fs/promises";
import path from "path";
import { requireWrite } from "@/lib/api-guard";

async function deletePhotoFile(url: string): Promise<void> {
  try {
    if (isR2Configured()) {
      const key = r2KeyFromUrl(url);
      if (key) await deleteFromR2(key);
    } else if (url.startsWith("/uploads/photos/")) {
      await unlink(path.join(process.cwd(), "public", url));
    }
  } catch (e) {
    // Non-bloquant : un fichier déjà absent ou une erreur de stockage ne doit
    // pas empêcher la suppression de la propriété — logué pour nettoyage manuel.
    console.error("[properties/delete] échec suppression fichier", url, e instanceof Error ? e.message : e);
  }
}

async function guard(req: NextRequest, id: string, write = false) {
  let auth;
  if (write) {
    const w = await requireWrite(req);
    if (w instanceof NextResponse) return { error: w };
    auth = w.auth;
  } else {
    auth = getAuthFromRequest(req);
    if (!auth) return { error: NextResponse.json({ error: "Non authentifié" }, { status: 401 }) };
  }
  const tenantId = getTenantId(req, auth);
  const property = await db.property.findFirst({ where: { id, tenant_id: tenantId } });
  if (!property) return { error: NextResponse.json({ error: "Propriété introuvable" }, { status: 404 }) };
  return { auth, tenantId, property };
}

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const g = await guard(req, params.id);
  if ("error" in g) return g.error;

  const property = await db.property.findUnique({
    where: { id: params.id },
    include: {
      photos: { orderBy: { position: "asc" } },
      compliance: true,
      ical_feeds: true,
      reservations: { orderBy: { check_in: "desc" }, take: 10 },
      tasks: { where: { status: { not: "done" } }, take: 10 },
    },
  });
  return NextResponse.json(property);
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const g = await guard(req, params.id, true);
  if ("error" in g) return g.error;

  const data = await req.json();
  const property = await db.property.update({
    where: { id: params.id },
    data: {
      name: data.name,
      description: data.description,
      property_type: data.property_type,
      status: data.status,
      address: data.address,
      city: data.city,
      postal_code: data.postal_code,
      max_guests: data.max_guests !== undefined ? parseInt(data.max_guests) : undefined,
      bedrooms: data.bedrooms !== undefined ? parseInt(data.bedrooms) : undefined,
      bathrooms: data.bathrooms !== undefined ? parseInt(data.bathrooms) : undefined,
      base_price_night: data.base_price_night !== undefined ? parseFloat(data.base_price_night) : undefined,
      cleaning_fee: data.cleaning_fee !== undefined ? parseFloat(data.cleaning_fee) : undefined,
      check_in_time: data.check_in_time,
      check_out_time: data.check_out_time,
      amenities: data.amenities ? JSON.stringify(data.amenities) : undefined,
      platform_rates: data.platform_rates ? JSON.stringify(data.platform_rates) : undefined,
    },
  });
  return NextResponse.json(property);
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const g = await guard(req, params.id, true);
  if ("error" in g) return g.error;

  // Nettoie les fichiers de stockage AVANT la suppression DB — la cascade
  // Prisma supprime les lignes PropertyPhoto mais jamais les fichiers R2/disque,
  // ce qui laisserait des fichiers orphelins facturés indéfiniment.
  const photos = await db.propertyPhoto.findMany({ where: { property_id: params.id }, select: { url: true } });
  await Promise.all(photos.map((p) => deletePhotoFile(p.url)));

  await db.property.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
