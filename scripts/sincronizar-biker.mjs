#!/usr/bin/env node
/**
 * Sincroniza data/eventos.json desde una exportación JSON de biker_competencias
 * (formato { columns, rows } de openbot.query_data o arreglo de objetos).
 *
 * Mantiene un único escritor de data/eventos.json, no lee el archivo interno de
 * SQLite y no requiere credenciales nuevas.
 *
 * Uso:
 *   node scripts/sincronizar-biker.mjs --entrada ruta.json
 *   cat export.json | node scripts/sincronizar-biker.mjs --entrada -
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const RUTA_ESQUEMA = resolve(ROOT, 'data/eventos.schema.json');
const RUTA_SALIDA = resolve(ROOT, 'data/eventos.json');
const RUTA_OVERRIDES = resolve(ROOT, 'data/biker-overrides.json');

const FUENTES_POR_HOST = [
  ['travesiadeportiva.com', 'Travesía Deportiva'],
  ['konvoka.co', 'Konvoka'],
  ['parceros.digital', 'Parceros'],
  ['aventureroscolombia.co', 'Aventureros Colombia'],
  ['ruralcycle.cc', 'Rural Cycle'],
  ['magicbike.com.co', 'Magic Bike'],
  ['titanracemtb.com', 'Titán Race'],
  ['federacioncolombianadeciclismo.com', 'Fedeciclismo'],
  ['sabanarace.com', 'Sabana Race'],
  ['transcordilleras.cc', 'Transcordilleras'],
  ['tatacoarace.com', 'Tatacoa Race'],
  ['santanderxtreme.com', 'Santander Xtreme'],
  ['la-leyenda.com', 'La Leyenda del Dorado'],
  ['tintoendurance.com', 'Tinto Endurance'],
  ['inderbu.gov.co', 'INDERBU'],
  ['tourdelcondor.com', 'Tour del Cóndor']
];

const limpiar = v => (v == null ? '' : String(v).trim());
const esNoPublicado = v => !limpiar(v) || /^no publicado$/i.test(limpiar(v));

function leerEntrada(ruta) {
  const texto = ruta === '-' ? readFileSync(0, 'utf8') : readFileSync(resolve(ruta), 'utf8');
  const crudo = JSON.parse(texto);
  if (Array.isArray(crudo)) return crudo;
  if (Array.isArray(crudo.columns) && Array.isArray(crudo.rows)) {
    return crudo.rows.map(fila => {
      const obj = {};
      crudo.columns.forEach((col, i) => { obj[col] = fila[i]; });
      return obj;
    });
  }
  throw new Error('Formato de entrada no reconocido: se esperaba un arreglo o { columns, rows }.');
}

function extraerInstagram(redSocial) {
  const s = limpiar(redSocial);
  if (esNoPublicado(s)) return '';
  if (/^@[A-Za-z0-9._]{1,30}$/.test(s)) return s;
  const m = s.match(/instagram\.com\/([A-Za-z0-9._]{1,30})(?:[\/?#]|$)/i);
  return m ? '@' + m[1] : '';
}

function derivarFuente(url) {
  const s = limpiar(url);
  if (!/^https:\/\//i.test(s)) return { fuente: 'Fuente oficial', fuenteUrl: null };
  try {
    const host = new URL(s).hostname.replace(/^www\./i, '').toLowerCase();
    for (const [dominio, nombre] of FUENTES_POR_HOST) {
      if (host === dominio || host.endsWith('.' + dominio)) {
        return { fuente: nombre, fuenteUrl: s };
      }
    }
    return { fuente: host.slice(0, 60), fuenteUrl: s };
  } catch {
    return { fuente: 'Fuente oficial', fuenteUrl: null };
  }
}

function derivarValorYPrecio(fila) {
  const texto = limpiar(fila.valor_inscripcion);
  const cop = typeof fila.valor_cop === 'number' && Number.isInteger(fila.valor_cop) ? fila.valor_cop : null;

  if (esNoPublicado(texto)) {
    return { valor: 'Valor no publicado', precioCop: null };
  }
  if (/^gratis\b/i.test(texto) && (cop === 0 || cop === null)) {
    return { valor: 'Gratis', precioCop: 0 };
  }
  if (/\bUSD\b|US\$/i.test(texto) && (cop === null || cop === 0)) {
    return { valor: texto.slice(0, 80), precioCop: null };
  }
  return {
    valor: texto.slice(0, 80),
    precioCop: cop !== null && cop > 0 ? cop : null
  };
}

function ahoraColombiaIso() {
  const ahora = new Date(Date.now() - 5 * 3600_000);
  return ahora.toISOString().slice(0, 19) + '-05:00';
}

function truncar(s, max) {
  const t = limpiar(s);
  return t.length <= max ? t : t.slice(0, max - 1).trimEnd() + '…';
}

function main() {
  const iEntrada = process.argv.indexOf('--entrada');
  const rutaEntrada = iEntrada > -1 ? process.argv[iEntrada + 1] : null;
  if (!rutaEntrada) {
    console.error('Uso: node scripts/sincronizar-biker.mjs --entrada <ruta.json|->');
    process.exit(1);
  }

  const esquema = JSON.parse(readFileSync(RUTA_ESQUEMA, 'utf8'));
  const departamentosValidos = new Set(esquema.$defs.evento.properties.departamento.enum);
  const overrides = existsSync(RUTA_OVERRIDES)
    ? JSON.parse(readFileSync(RUTA_OVERRIDES, 'utf8')).eventos ?? {}
    : {};

  const filas = leerEntrada(rutaEntrada);
  const eventos = [];
  const omitidos = [];

  for (const fila of filas) {
    const id = limpiar(fila.clave_unica || fila.id);
    const ov = overrides[id] ?? {};

    if (ov.omitir) {
      omitidos.push({ id, nombre: limpiar(fila.nombre), motivo: ov.motivo || 'Omitido por configuración' });
      continue;
    }

    const departamento = limpiar(ov.departamento ?? fila.departamento);
    if (!departamentosValidos.has(departamento)) {
      omitidos.push({
        id,
        nombre: limpiar(fila.nombre),
        motivo: `departamento "${departamento}" fuera del esquema (32 departamentos + Bogotá D.C.)`
      });
      continue;
    }

    const municipio = limpiar(ov.municipio ?? fila.municipio);
    const organizador = limpiar(ov.organizador ?? (esNoPublicado(fila.coordinadores) ? 'Organizador no publicado' : fila.coordinadores));
    const instagram = ov.instagram !== undefined ? limpiar(ov.instagram) : extraerInstagram(fila.red_social);
    const { valor: valorBase, precioCop: precioBase } = derivarValorYPrecio(fila);
    const valor = truncar(ov.valor !== undefined ? ov.valor : valorBase, 80);
    const precioCop = ov.precioCop !== undefined ? ov.precioCop : precioBase;
    const notaBase = esNoPublicado(fila.notas) ? '' : limpiar(fila.notas);
    const nota = truncar(ov.nota !== undefined ? ov.nota : notaBase, 200);
    const estadoCrudo = limpiar(ov.estado ?? fila.estado) || 'verificada';
    // biker_competencias marca eventos con fecha pasada como 'finalizada'; el esquema de Rodada conserva la ficha histórica y filtra por fecha >= hoy.
    const estado = estadoCrudo === 'finalizada' ? 'verificada' : estadoCrudo;
    const baseFuente = derivarFuente(ov.fuenteUrl !== undefined ? ov.fuenteUrl : fila.url_fuente);
    const fuente = truncar(ov.fuente ?? baseFuente.fuente, 60);
    const fuenteUrl = ov.fuenteUrl !== undefined ? ov.fuenteUrl : baseFuente.fuenteUrl;

    eventos.push({
      id,
      fecha: limpiar(ov.fecha ?? fila.fecha_evento),
      nombre: truncar(ov.nombre ?? fila.nombre, 160),
      municipio: truncar(municipio, 80),
      departamento,
      organizador: truncar(organizador, 120),
      instagram,
      valor,
      precioCop,
      nota,
      estado,
      fuente,
      fuenteUrl
    });
  }

  eventos.sort((a, b) =>
    a.fecha.localeCompare(b.fecha) ||
    a.nombre.localeCompare(b.nombre, 'es') ||
    a.id.localeCompare(b.id)
  );

  const salida = {
    $schema: './eventos.schema.json',
    generado: ahoraColombiaIso(),
    eventos
  };

  writeFileSync(RUTA_SALIDA, JSON.stringify(salida, null, 2) + '\n', 'utf8');

  const conValor = eventos.filter(e => e.valor && e.valor !== 'Valor no publicado').length;
  const gratis = eventos.filter(e => e.precioCop === 0).length;
  const conUrl = eventos.filter(e => Boolean(e.fuenteUrl)).length;

  console.log(`✓ Sincronización completa: ${eventos.length} de ${filas.length} eventos escritos en data/eventos.json`);
  console.log(`  Con tarifa registrada: ${conValor} (gratis explícito: ${gratis}) · Con fuenteUrl: ${conUrl}`);
  if (omitidos.length) {
    console.log(`  Omitidos explícitamente (${omitidos.length}):`);
    for (const o of omitidos) console.log(`   - ${o.id} (${o.nombre}): ${o.motivo}`);
  }
}

main();
