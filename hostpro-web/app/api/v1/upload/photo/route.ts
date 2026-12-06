export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/api-guard";
import { getTenantId } from "@/lib/auth-server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import crypto from "crypto";
import sharp from "sharp";
import { isR2Configured, uploadToR2 } from "@/lib/r2";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads", "photos");
const MAX_SIZE = 5 * 1024 * 1024; // 5 MB
// Formats raster autorisés. SVG volontairement exclu (peut contenir du JS).
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

export async function POST(req: NextRequest) {
  // ── 1. Auth (rôle manager minimum pour modifier un logement) ──────────────
  const guard = await requireAuth(req, { minRole: "manager" });
  if (guard instanceof NextResponse) return guard;
  const { auth } = guard;
  const tenantId = getTenantId(req, auth);

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const property_id = formData.get("property_id");

    if (!file || typeof property_id !== "string") {
      return NextResponse.json({ error: "Fichier et property_id requis" }, { status: 400 });
    }

    // ── 2. Le property_id doit appartenir au tenant du JWT (anti-IDOR) ───────
    const property = await db.property.findFirst({
      where: { id: property_id, tenant_id: tenantId },
      select: { id: true },
    });
    if (!property) {
      return NextResponse.json({ error: "Propriété introuvable" }, { status: 404 });
    }

    // ── 3. Garde-fous déclaratifs (type + taille annoncés) ──────────────────
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json({ error: "Format non supporté (JPEG, PNG, WebP, AVIF)" }, { status: 400 });
    }
    if (file.size > MAX_SIZE) {
      return NextResponse.json({ error: "Fichier trop volumineux (max 5 Mo)" }, { status: 400 });
    }

    const inputBuffer = Buffer.from(await file.arrayBuffer());

    // ── 4. Validation RÉELLE du contenu + neutralisation ─────────────────────
    // sharp décode l'image : si ce n'est pas une vraie image raster, il lève une
    // erreur (rejette les polyglots, SVG-JS, fichiers renommés). La ré-encodage
    // en WebP supprime tout payload/métadonnée EXIF malveillant. On ignore
    // l'extension et le type déclarés par le client — seule la sortie compte.
    let outputBuffer: Buffer;
    try {
      const image = sharp(inputBuffer, { failOn: "error" });
      const meta = await image.metadata();
      if (!meta.width || !meta.height) {
        throw new Error("no raster dimensions");
      }
      // Borne anti-décompression-bomb : refuse les images démesurées.
      if (meta.width > 12000 || meta.height > 12000) {
        return NextResponse.json({ error: "Dimensions d'image trop grandes" }, { status: 400 });
      }
      outputBuffer = await image
        .rotate() // applique l'orientation EXIF puis la supprime
        .resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 82 })
        .toBuffer();
    } catch {
      return NextResponse.json({ error: "Fichier image invalide ou corrompu" }, { status: 400 });
    }

    // ── 5. Nom de fichier 100% aléatoire — aucune donnée client dans le chemin
    // (élimine le path-traversal via property_id ou file.name).
    const filename = `${crypto.randomUUID()}.webp`;

    // Stockage : R2 (persistant) en priorité. Le filesystem local des fonctions
    // Vercel est éphémère — un fichier écrit là disparaît au prochain déploiement
    // ou cold start, donc jamais utilisé en production tant que R2 n'est pas prêt.
    let url: string;
    if (isR2Configured()) {
      url = await uploadToR2(`photos/${filename}`, outputBuffer, "image/webp");
    } else if (process.env.NODE_ENV !== "production") {
      const filePath = path.join(UPLOAD_DIR, filename);
      await mkdir(UPLOAD_DIR, { recursive: true });
      await writeFile(filePath, outputBuffer);
      url = `/uploads/photos/${filename}`;
    } else {
      return NextResponse.json(
        { error: "Stockage des photos non configuré. Contactez l'administrateur." },
        { status: 503 }
      );
    }

    const existingCount = await db.propertyPhoto.count({ where: { property_id } });
    const isCover = existingCount === 0;

    const photo = await db.propertyPhoto.create({
      data: { property_id, url, filename, position: existingCount, is_cover: isCover },
    });

    if (isCover) {
      await db.property.update({ where: { id: property_id }, data: { cover_photo_url: url } });
    }

    return NextResponse.json(photo, { status: 201 });
  } catch (e) {
    console.error("[upload]", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "Erreur upload" }, { status: 500 });
  }
}
