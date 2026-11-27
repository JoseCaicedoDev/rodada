#!/usr/bin/env node
/**
 * Regenera src/data/eventos.json a partir del frontmatter de wiki/eventos/*.md
 * (la wiki es la fuente de verdad de los datos; el JSON es un derivado).
 *
 * Uso:  npm run datos          → escribe el JSON
 *       npm run datos -- --check → solo verifica que estén sincronizados (sale con 1 si no)
 *
 * Formato del frontmatter: una clave por línea, valor en JSON literal.
 *   fecha: "2026-12-05"
 *   precioCop: null
 * Ver wiki/conceptos/modelo-de-datos.md
 */
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIR = resolve(ROOT, 'wiki/eventos');
const SALIDA = resolve(ROOT, 'src/data/eventos.json');
const CAMPOS = ['id', 'fecha', 'nombre', 'municipio', 'departamento', 'organizador', 'instagram',
  'valor', 'precioCop', 'nota', 'estado', 'fuente', 'fuenteUrl'];

function leerFrontmatter(archivo) {
  const texto = readFileSync(resolve(DIR, archivo), 'utf8');
  const bloque = texto.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!bloque) throw new Error(`${archivo}: sin frontmatter`);
  const datos = {};
  for (const linea of bloque[1].split(/\r?\n/)) {
    const m = linea.match(/^(\w+):\s*(.*)$/);
    if (!m) continue;
    try { datos[m[1]] = JSON.parse(m[2]); } catch { datos[m[1]] = m[2]; }
  }
  return datos;
}

const eventos = readdirSync(DIR)
  .filter(f => f.endsWith('.md'))
  .map(leerFrontmatter)
  .filter(d => d.tipo === 'evento' && d.publicar !== false)
  .map(d => {
    const faltan = CAMPOS.filter(c => !(c in d));
    if (faltan.length) throw new Error(`${d.id ?? '¿sin id?'}: faltan campos ${faltan.join(', ')}`);
    return Object.fromEntries(CAMPOS.map(c => [c, d[c]]));
  })
  .sort((a, b) => a.fecha.localeCompare(b.fecha) || a.nombre.localeCompare(b.nombre, 'es'));

const json = JSON.stringify(eventos, null, 2) + '\n';

if (process.argv.includes('--check')) {
  const actual = readFileSync(SALIDA, 'utf8').replace(/\r\n/g, '\n');
  if (actual !== json) {
    console.error('✗ src/data/eventos.json no coincide con wiki/eventos. Ejecuta: npm run datos');
    process.exit(1);
  }
  console.log(`✓ ${eventos.length} eventos sincronizados`);
} else {
  writeFileSync(SALIDA, json);
  console.log(`✓ ${eventos.length} eventos escritos en src/data/eventos.json`);
}
