// Trae el icono que publica hoy cada app y lo deja en assets/icons/<id>.webp.
// Lee el <link rel="apple-touch-icon"> de la demo, así que sigue al icono aunque cambie de nombre.
// assets/icons/sources.json guarda la huella del original: si no ha cambiado, no se toca nada.
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const APPS = {
  ascension: "https://ascension.raclos.es/demo",
  loopdeck: "https://loopdeck.raclos.es/demo",
  porrapp: "https://porrapp.app/demo",
  portfolio: "https://cartera.raclos.es/demo",
};
const SIZE = 112;
const DIR = new URL("../assets/icons/", import.meta.url);
const SOURCES = new URL("sources.json", DIR);

const get = async (url) => {
  const res = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 (sync-icons)" }, signal: AbortSignal.timeout(30000) });
  if (!res.ok) throw new Error(`${url} responde ${res.status}`);
  return res;
};

const iconUrl = async (page) => {
  const html = await (await get(page)).text();
  const link = (html.match(/<link\b[^>]*>/gi) || []).find((l) => /rel=["']apple-touch-icon["']/i.test(l));
  const href = link && link.match(/href=["']([^"']+)["']/i);
  if (!href) throw new Error(`${page} no declara apple-touch-icon`);
  const url = new URL(href[1], page);
  if (url.origin !== new URL(page).origin) throw new Error(`el icono de ${page} está en otro dominio: ${url}`);
  return url.href;
};

const sources = JSON.parse(await readFile(SOURCES, "utf8").catch(() => "{}"));
let failed = false;
let changed = 0;

for (const [id, page] of Object.entries(APPS)) {
  try {
    const url = await iconUrl(page);
    const png = Buffer.from(await (await get(url)).arrayBuffer());
    const sha256 = createHash("sha256").update(png).digest("hex");
    if (sources[id]?.sha256 === sha256) {
      console.log(`${id}: sin cambios`);
      continue;
    }
    const webp = await sharp(png).resize(SIZE, SIZE, { fit: "cover" }).webp({ quality: 90 }).toBuffer();
    await writeFile(new URL(`${id}.webp`, DIR), webp);
    sources[id] = { url, sha256 };
    changed++;
    console.log(`${id}: actualizado desde ${url}`);
  } catch (e) {
    failed = true;
    console.error(`${id}: se conserva el icono actual (${e.message})`);
  }
}

if (changed) await writeFile(SOURCES, JSON.stringify(sources, null, 2) + "\n");
process.exitCode = failed ? 1 : 0;
