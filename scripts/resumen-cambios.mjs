#!/usr/bin/env node
/**
 * Compara dos versiones de data/eventos.json e imprime un resumen en Markdown.
 * Lo usa el workflow para el resumen de la ejecución y para wiki/log.md.
 *
 * Uso: node scripts/resumen-cambios.mjs <previo.json> <actual.json> [--linea]
 *   --linea  → una sola línea para el log ("+2 / ~1 / −0")
 */
import { readFileSync, existsSync } from 'node:fs';

const [rutaPrevio, rutaActual] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const enLinea = process.argv.includes('--linea');
const leer = r => (r && existsSync(r) ? JSON.parse(readFileSync(r, 'utf8')).eventos ?? [] : []);

const previo = new Map(leer(rutaPrevio).map(e => [e.id, e]));
const actual = new Map(leer(rutaActual).map(e => [e.id, e]));

const nuevos = [...actual.keys()].filter(id => !previo.has(id));
const quitados = [...previo.keys()].filter(id => !actual.has(id));
const cambiados = [...actual.keys()].filter(id => previo.has(id) && JSON.stringify(previo.get(id)) !== JSON.stringify(actual.get(id)));

const campos = id => {
  const a = previo.get(id), b = actual.get(id);
  return [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
};

if (enLinea) {
  const partes = [`+${nuevos.length} nuevos`, `~${cambiados.length} modificados`, `−${quitados.length} retirados`];
  console.log(`${partes.join(' · ')} · total ${actual.size}`);
  process.exit(0);
}

const lineas = ['### Cambios en los eventos', ''];
if (!nuevos.length && !quitados.length && !cambiados.length) lineas.push('Sin cambios en los datos.');
for (const id of nuevos) lineas.push(`- ➕ **${actual.get(id).nombre}** (${actual.get(id).fecha}, ${actual.get(id).municipio})`);
for (const id of cambiados) lineas.push(`- ✏️ **${actual.get(id).nombre}**: ${campos(id).join(', ')}`);
for (const id of quitados) lineas.push(`- ➖ **${previo.get(id).nombre}** (${previo.get(id).fecha})`);
lineas.push('', `Total en el archivo: ${actual.size}`);
console.log(lineas.join('\n'));
