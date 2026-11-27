/**
 * Utilidades de fecha. Los eventos se guardan como 'AAAA-MM-DD' (hora de Colombia, UTC-5).
 */
const DIAS = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB'];
const MESES = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];

/** Fecha del evento a las 7:00 a. m. hora Colombia. */
export const aFecha = iso => new Date(`${iso}T07:00:00-05:00`);

/** "SÁB 05 DIC" */
export function etiquetaCorta(iso) {
  const d = aFecha(iso);
  return `${DIAS[d.getUTCDay()]} ${String(d.getUTCDate()).padStart(2, '0')} ${MESES[d.getUTCMonth()]}`;
}

/** "SÁB 05 DIC 2026" */
export const etiquetaLarga = iso => `${etiquetaCorta(iso)} ${aFecha(iso).getUTCFullYear()}`;

/** ¿Cae en sábado o domingo? */
export const esFinDeSemana = iso => [0, 6].includes(aFecha(iso).getUTCDay());

/** Identificador del fin de semana: la fecha del sábado (un domingo apunta al sábado anterior). */
export function claveFinDeSemana(iso) {
  const d = aFecha(iso);
  if (d.getUTCDay() === 0) d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

/** Días completos que faltan (redondeo hacia arriba, nunca negativo). */
export const diasHasta = (iso, ahora = Date.now()) =>
  Math.max(0, Math.ceil((aFecha(iso).getTime() - ahora) / 86_400_000));
