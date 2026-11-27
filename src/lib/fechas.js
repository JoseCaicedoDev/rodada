/**
 * Utilidades de fecha. Los eventos se guardan como 'AAAA-MM-DD' (hora de Colombia, UTC-5).
 */
const DIAS = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB'];
const MESES = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
const MESES_LARGOS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/** Fecha del evento a las 7:00 a. m. hora Colombia. */
export const aFecha = iso => new Date(`${iso}T07:00:00-05:00`);

/** Fecha de hoy en Colombia como 'AAAA-MM-DD'. */
export const hoyColombia = (ahora = Date.now()) => new Date(ahora - 5 * 3600_000).toISOString().slice(0, 10);

/** "SÁB 05 DIC" */
export function etiquetaCorta(iso) {
  const d = aFecha(iso);
  return `${DIAS[d.getUTCDay()]} ${String(d.getUTCDate()).padStart(2, '0')} ${MESES[d.getUTCMonth()]}`;
}

/** "SÁB 05 DIC 2026" */
export const etiquetaLarga = iso => `${etiquetaCorta(iso)} ${aFecha(iso).getUTCFullYear()}`;

/** "DIC 2026" */
export const etiquetaMes = iso => `${MESES[aFecha(iso).getUTCMonth()]} ${aFecha(iso).getUTCFullYear()}`;

/** "5 de diciembre" */
export const etiquetaNatural = iso => `${aFecha(iso).getUTCDate()} de ${MESES_LARGOS[aFecha(iso).getUTCMonth()]}`;

/** "27 nov 2026" a partir de un ISO date-time */
export function etiquetaActualizado(isoDateTime) {
  const d = new Date(new Date(isoDateTime).getTime() - 5 * 3600_000);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getUTCDate()} ${MESES[d.getUTCMonth()].toLowerCase()} ${d.getUTCFullYear()}`;
}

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

/** Días entre dos fechas ISO (b − a). */
export const diasEntre = (a, b) => Math.round((aFecha(b) - aFecha(a)) / 86_400_000);

/** Primer día del mes y último día del mes de una fecha ISO. */
export function inicioMes(iso) { return `${iso.slice(0, 7)}-01`; }
export function finMes(iso) {
  const d = aFecha(iso);
  const ultimo = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0));
  return ultimo.toISOString().slice(0, 10);
}
