#!/usr/bin/env node
/**
 * Lint mecánico de la wiki (complementa el lint que hace el LLM, ver CLAUDE.md):
 *  - enlaces [[...]] que no apuntan a ninguna página
 *  - páginas huérfanas (sin enlaces entrantes)
 *  - páginas que no aparecen en wiki/index.md
 * Uso: npm run lint:wiki
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve, dirname, basename, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WIKI = resolve(ROOT, 'wiki');

const paginas = [];
(function recorrer(dir) {
  for (const f of readdirSync(dir)) {
    const ruta = resolve(dir, f);
    if (statSync(ruta).isDirectory()) recorrer(ruta);
    else if (f.endsWith('.md')) paginas.push(ruta);
  }
})(WIKI);

const nombre = ruta => basename(ruta, '.md');
const existentes = new Set(paginas.map(nombre));
const entrantes = new Map(paginas.map(p => [nombre(p), 0]));
const indice = readFileSync(resolve(WIKI, 'index.md'), 'utf8');
const problemas = [];

for (const p of paginas) {
  const texto = readFileSync(p, 'utf8');
  for (const [, destino] of texto.matchAll(/\[\[([^\]|#]+)(?:[|#][^\]]*)?\]\]/g)) {
    const n = destino.trim();
    if (!existentes.has(n)) problemas.push(`enlace roto  ${relative(ROOT, p)} → [[${n}]]`);
    else if (n !== nombre(p)) entrantes.set(n, entrantes.get(n) + 1);
  }
}

const especiales = new Set(['index', 'log']);
for (const [n, cuenta] of entrantes) {
  if (especiales.has(n)) continue;
  if (cuenta === 0) problemas.push(`huérfana     ${n}`);
  if (!indice.includes(`[[${n}]]`)) problemas.push(`fuera de index.md  ${n}`);
}

if (problemas.length) {
  console.error(problemas.map(x => '✗ ' + x).join('\n'));
  process.exit(1);
}
console.log(`✓ wiki sana: ${paginas.length} páginas, sin enlaces rotos ni huérfanas`);
