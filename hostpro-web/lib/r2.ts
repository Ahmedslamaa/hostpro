// Host Pro — Stockage objet Cloudflare R2 (API compatible S3).
// Remplace l'écriture sur disque local, incompatible avec le filesystem
// éphémère des fonctions serverless Vercel (les fichiers écrits en local
// disparaissent au redéploiement / cold start suivant).

import { S3Client, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";

const ACCOUNT_ID = process.env.R2_ACCOUNT_ID;
const ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID;
const SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY;
const BUCKET_NAME = process.env.R2_BUCKET_NAME;
// URL publique servant le bucket : soit un domaine personnalisé relié au bucket
// (recommandé), soit l'URL r2.dev publique activée dans le dashboard Cloudflare.
const PUBLIC_URL = process.env.R2_PUBLIC_URL;

export function isR2Configured(): boolean {
  return !!(ACCOUNT_ID && ACCESS_KEY_ID && SECRET_ACCESS_KEY && BUCKET_NAME && PUBLIC_URL);
}

let client: S3Client | null = null;
function getClient(): S3Client {
  if (!client) {
    client = new S3Client({
      region: "auto",
      endpoint: `https://${ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: { accessKeyId: ACCESS_KEY_ID!, secretAccessKey: SECRET_ACCESS_KEY! },
    });
  }
  return client;
}

/** Upload un buffer vers R2 et retourne son URL publique. */
export async function uploadToR2(key: string, body: Buffer, contentType: string): Promise<string> {
  await getClient().send(
    new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
      Body: body,
      ContentType: contentType,
      CacheControl: "public, max-age=31536000, immutable",
    })
  );
  return `${PUBLIC_URL!.replace(/\/$/, "")}/${key}`;
}

/** Supprime un objet R2 à partir de sa clé (ex: "photos/<uuid>.webp"). */
export async function deleteFromR2(key: string): Promise<void> {
  await getClient().send(new DeleteObjectCommand({ Bucket: BUCKET_NAME, Key: key }));
}

/** Extrait la clé R2 depuis une URL publique stockée en base. */
export function r2KeyFromUrl(url: string): string | null {
  if (!PUBLIC_URL) return null;
  const prefix = `${PUBLIC_URL.replace(/\/$/, "")}/`;
  return url.startsWith(prefix) ? url.slice(prefix.length) : null;
}
