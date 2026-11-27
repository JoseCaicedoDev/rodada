/**
 * Lógica de dominio sobre la lista de eventos (sin DOM: se usa en el build y en el navegador).
 * Esquema de datos: wiki/conceptos/modelo-de-datos.md
 */
import { aFecha, esFinDeSemana, claveFinDeSemana } from './fechas.js';

export const ordenar = eventos => [...eventos].sort((a, b) => a.fecha.localeCompare(b.fecha));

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

/** Próximo evento a partir de `ahora`; si todos pasaron, devuelve null. */
export const proximo = (eventos, ahora = Date.now()) =>
  ordenar(eventos).find(e => aFecha(e.fecha).getTime() > ahora) ?? null;
