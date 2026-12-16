#!/usr/bin/env node
/*
 * Materializa los iconos PNG de la PWA desde sus fuentes de texto.
 *
 * El repositorio se sube como snapshot UTF-8 sin binarios: los iconos
 * viven como public/assets/<nombre>.png.b64 (base64 en texto) y este
 * script los decodifica a public/<nombre>.png.
 *
 * - En GitHub Pages lo ejecuta el workflow antes de publicar.
 * - El servidor propio puede servir los .png directamente desde los
 *   .b64 sin materializar; materializar también funciona.
 *
 * Uso: node scripts/materialize-assets.mjs
 */
import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const assetsDir = path.join(root, 'public', 'assets');
const publicDir = path.join(root, 'public');

const entries = await readdir(assetsDir);
const sources = entries.filter((name) => name.endsWith('.png.b64')).sort();
if (!sources.length) {
  console.error('Sin fuentes .png.b64 en public/assets/');
  process.exit(1);
}
await mkdir(publicDir, { recursive: true });
for (const name of sources) {
  const targetName = name.slice(0, -'.b64'.length);
  const text = await readFile(path.join(assetsDir, name), 'utf8');
  const bytes = Buffer.from(text.replace(/\s+/g, ''), 'base64');
  const isPng = bytes.length > 8
    && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  if (!isPng) {
    console.error(`${name}: el contenido decodificado no es un PNG`);
    process.exit(1);
  }
  await writeFile(path.join(publicDir, targetName), bytes);
  console.log(`public/${targetName} (${bytes.length} bytes)`);
}
