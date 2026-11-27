/**
 * Lógica de dominio sobre la lista de eventos (sin DOM: se usa en el build y en el navegador).
 * Contrato de datos: data/eventos.schema.json · wiki/conceptos/modelo-de-datos.md
 */
import { aFecha, hoyColombia, esFinDeSemana, claveFinDeSemana, etiquetaMes } from './fechas.js';

export const ordenar = eventos =>
  [...eventos].sort((a, b) => a.fecha.localeCompare(b.fecha) || a.nombre.localeCompare(b.nombre, 'es'));

/** Eventos que se muestran: de hoy en adelante y no cancelados. */
export const vigentes = (eventos, ahora = Date.now()) => {
  const hoy = hoyColombia(ahora);
  return ordenar(eventos.filter(e => e.fecha >= hoy && e.estado !== 'cancelada'));
};

export const departamentos = eventos => [...new Set(eventos.map(e => e.departamento))];

export const fechasUnicas = eventos => [...new Set(eventos.map(e => e.fecha))];

/** estado = { departamento: 'Todos' | string, fecha: null | 'AAAA-MM-DD' } */
export const filtrar = (eventos, estado) =>
  eventos.filter(e =>
    (estado.departamento === 'Todos' || e.departamento === estado.departamento) &&
    (!estado.fecha || e.fecha === estado.fecha)
  );

export function resumen(eventos) {
  return {
    total: eventos.length,
    departamentos: departamentos(eventos).length,
    findes: new Set(eventos.filter(e => esFinDeSemana(e.fecha)).map(e => claveFinDeSemana(e.fecha))).size
  };
}

/** Próximo evento a partir de `ahora`; null si no hay. */
export const proximo = (eventos, ahora = Date.now()) =>
  ordenar(eventos).find(e => aFecha(e.fecha).getTime() > ahora) ?? null;

/** "DIC 2026 — ENE 2027" según el rango de eventos. */
export function etiquetaTemporada(eventos) {
  if (!eventos.length) return 'PRÓXIMAMENTE';
  const ini = etiquetaMes(eventos[0].fecha);
  const fin = etiquetaMes(eventos[eventos.length - 1].fecha);
  return ini === fin ? ini : `${ini} — ${fin}`;
}

const formatoCop = n => '$' + n.toLocaleString('es-CO').replace(/,/g, '.') + ' COP';

/** Texto de precio: usa `valor` si viene, si no lo deriva de `precioCop`. */
export function textoValor(e) {
  if (e.valor) return e.valor;
  if (e.precioCop === 0) return 'Gratis';
  if (typeof e.precioCop === 'number') return formatoCop(e.precioCop);
  return 'Valor no publicado';
}
