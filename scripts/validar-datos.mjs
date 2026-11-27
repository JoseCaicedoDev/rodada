#!/usr/bin/env node
/**
 * Valida data/eventos.json antes de publicar. Si algo falla, el workflow se detiene
 * y el sitio sigue mostrando la última versión buena.
 *
 *  1. JSON Schema (data/eventos.schema.json)
 *  2. Reglas que el esquema no expresa: ids únicos, fechas reales, sin duplicados
 *     por (nombre + fecha + municipio), `generado` no en el futuro.
 *  3. Freno de seguridad: si respecto a la versión anterior desaparece más del
 *     UMBRAL de los eventos futuros, se bloquea (protege de un scraping roto que
 *     devuelve una lista vacía o parcial). Se salta con [forzar-datos] en el commit.
 *
 * Uso: node scripts/validar-datos.mjs [--previo ruta.json]
 * Variables: FORZAR_DATOS=1 desactiva el freno 3.
 */
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const UMBRAL_CAIDA = 0.5;
const errores = [];
const avisos = [];

const leer = ruta => JSON.parse(readFileSync(ruta, 'utf8'));
const datos = leer(resolve(ROOT, 'data/eventos.json'));
const esquema = leer(resolve(ROOT, 'data/eventos.schema.json'));

// 1. Esquema
const ajv = new Ajv({ allErrors: true, strict: true });
addFormats(ajv);
const validar = ajv.compile(esquema);
if (!validar(datos)) {
  for (const e of validar.errors) errores.push(`esquema ${e.instancePath || '/'} ${e.message}`);
}

// 2. Reglas adicionales
const eventos = Array.isArray(datos.eventos) ? datos.eventos : [];
const hoy = new Date(Date.now() - 5 * 3600_000).toISOString().slice(0, 10); // Colombia

const vistos = new Set();
const claves = new Map();
const normal = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

for (const e of eventos) {
  if (vistos.has(e.id)) errores.push(`id duplicado: ${e.id}`);
  vistos.add(e.id);

  const d = new Date(`${e.fecha}T12:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== e.fecha) errores.push(`fecha inexistente en ${e.id}: ${e.fecha}`);

  const clave = `${normal(e.nombre)}|${e.fecha}|${normal(e.municipio)}`;
  if (claves.has(clave)) errores.push(`posible duplicado: ${e.id} y ${claves.get(clave)}`);
  claves.set(clave, e.id);

  if (!e.fuenteUrl) avisos.push(`${e.id} sin fuenteUrl`);
}

if (datos.generado && new Date(datos.generado).getTime() > Date.now() + 10 * 60_000) {
  errores.push(`"generado" está en el futuro: ${datos.generado}`);
}
const DIAS_SIN_ACTUALIZAR = 7;
if (datos.generado && Date.now() - new Date(datos.generado).getTime() > DIAS_SIN_ACTUALIZAR * 86_400_000) {
  avisos.push(`los datos no se actualizan hace más de ${DIAS_SIN_ACTUALIZAR} días (generado: ${datos.generado}). ¿El agente está corriendo?`);
}

// 3. Freno de seguridad frente a la versión anterior
const iPrevio = process.argv.indexOf('--previo');
const rutaPrevio = iPrevio > -1 ? process.argv[iPrevio + 1] : null;
const forzar = process.env.FORZAR_DATOS === '1';
const futuros = lista => lista.filter(e => e.fecha >= hoy && e.estado !== 'cancelada');

if (rutaPrevio && existsSync(rutaPrevio)) {
  try {
    const previo = leer(rutaPrevio);
    const antes = futuros(previo.eventos ?? []).length;
    const ahora = futuros(eventos).length;
    if (antes >= 4 && ahora < antes * (1 - UMBRAL_CAIDA)) {
      const msj = `eventos futuros bajaron de ${antes} a ${ahora} (más del ${UMBRAL_CAIDA * 100}%)`;
      if (forzar) avisos.push(`${msj}: aceptado por [forzar-datos]`);
      else errores.push(`${msj}. Si es correcto, incluye [forzar-datos] en el mensaje del commit.`);
    }
  } catch {
    avisos.push('no se pudo leer la versión anterior; se omite el freno de seguridad');
  }
}

// Resultado
const publicables = futuros(eventos).length;
for (const a of avisos) console.warn(`⚠ ${a}`);
if (errores.length) {
  console.error(errores.map(e => `✗ ${e}`).join('\n'));
  console.error(`\n✗ data/eventos.json NO es válido (${errores.length} error(es)). No se publica.`);
  process.exit(1);
}
console.log(`✓ data/eventos.json válido: ${eventos.length} eventos, ${publicables} vigentes para publicar`);
