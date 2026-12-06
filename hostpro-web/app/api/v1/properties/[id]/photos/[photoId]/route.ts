export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/api-guard";
import { getTenantId } from "@/lib/auth-server";
import { isR2Configured, deleteFromR2, r2KeyFromUrl } from "@/lib/r2";
import { unlink } from "fs/promises";
import path from "path";

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string; photoId: string } }
) {
  const guard = await requireAuth(req, { minRole: "manager" });
  if (guard instanceof NextResponse) return guard;
  const { auth } = guard;
  const tenantId = getTenantId(req, auth);

  // Le bien doit appartenir au tenant du JWT (anti-IDOR) ET la photo doit
  // appartenir à ce bien précis — empêche de supprimer la photo d'un autre bien
  // en devinant son id.
  const photo = await db.propertyPhoto.findFirst({
    where: { id: params.photoId, property_id: params.id, property: { tenant_id: tenantId } },
  });
  if (!photo) {
    return NextResponse.json({ error: "Photo introuvable" }, { status: 404 });
  }

  try {
    if (isR2Configured()) {
      const key = r2KeyFromUrl(photo.url);
      if (key) await deleteFromR2(key);
    } else if (photo.url.startsWith("/uploads/photos/")) {
      await unlink(path.join(process.cwd(), "public", photo.url)).catch(() => null);
    }
  } catch (e) {
    console.error("[photos/delete] échec suppression fichier stockage", e instanceof Error ? e.message : e);
    // On continue : mieux vaut une ligne DB orpheline visible qu'un blocage total.
  }

  await db.propertyPhoto.delete({ where: { id: photo.id } });

  // Si la photo supprimée était la couverture, promeut la suivante (s'il y en a une).
  if (photo.is_cover) {
    const next = await db.propertyPhoto.findFirst({
      where: { property_id: params.id },
      orderBy: { position: "asc" },
    });
    if (next) {
      await db.$transaction([
        db.propertyPhoto.update({ where: { id: next.id }, data: { is_cover: true } }),
        db.property.update({ where: { id: params.id }, data: { cover_photo_url: next.url } }),
      ]);
    } else {
      await db.property.update({ where: { id: params.id }, data: { cover_photo_url: null } });
    }
  }

  return NextResponse.json({ success: true });
}
