/**
 * Génère les icônes de l'app mobile Expo (hostpro-mobile/assets)
 * à partir de la MÊME source que le web : public/icon-source.svg.
 * Aucun changement de design — juste les tailles/format Expo.
 */
import sharp from "sharp";
import { readFileSync, existsSync, mkdirSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dir = dirname(fileURLToPath(import.meta.url));
const src = resolve(__dir, "../public/icon-source.svg");
const outDir = resolve(__dir, "../../hostpro-mobile/assets");

if (!existsSync(src)) { console.error("icon-source.svg introuvable"); process.exit(1); }
if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });

const svg = readFileSync(src);
const ROSE = { r: 188, g: 0, b: 70, alpha: 1 }; // #BC0046

async function full(size, out) {
  await sharp(svg, { density: 400 }).resize(size, size).png({ compressionLevel: 9 }).toFile(resolve(outDir, out));
  console.log("  ✓", out, `(${size}px)`);
}

// Logo centré sur fond (pour splash / adaptive) avec marge de sécurité
async function padded(size, inner, bg, out) {
  const pad = Math.round((size - inner) / 2);
  const logo = await sharp(svg, { density: 400 }).resize(inner, inner).png().toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: bg } })
    .composite([{ input: logo, top: pad, left: pad }])
    .png({ compressionLevel: 9 }).toFile(resolve(outDir, out));
  console.log("  ✓", out, `(${size}px, logo ${inner}px)`);
}

console.log("Génération des icônes mobile Expo…");
await full(1024, "icon.png");                                   // icône app iOS/Android
await padded(1024, 660, ROSE, "adaptive-icon.png");             // Android adaptive (safe zone ~65%)
await padded(1284, 560, { r: 255, g: 255, b: 255, alpha: 1 }, "splash.png"); // splash sur blanc
await full(196, "favicon.png");                                 // favicon Expo web
console.log("✓ Icônes mobile générées dans", outDir);
