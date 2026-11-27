/**
 * Grupos de filtros del calendario.
 *  - DepartmentFilters: "Todos" + un chip por departamento con eventos.
 *  - DateFilters: un chip por fecha con su conteo (clic de nuevo = quitar filtro).
 */
import { html } from '../lib/html.js';
import { etiquetaCorta } from '../lib/fechas.js';
import { departamentos, fechasUnicas } from '../lib/eventos.js';
import { FilterChip } from './FilterChip.js';

export const DepartmentFilters = (eventos, estado) => html`${
  ['Todos', ...departamentos(eventos)].map(dep =>
    FilterChip({ grupo: 'departamento', valor: dep, etiqueta: dep, activo: estado.departamento === dep })
  )
}`;

export const DateFilters = (eventos, estado) => html`${
  fechasUnicas(eventos).map(fecha => {
    const n = eventos.filter(e => e.fecha === fecha).length;
    return FilterChip({
      grupo: 'fecha',
      valor: fecha,
      etiqueta: `${etiquetaCorta(fecha)} · ${n === 1 ? '1 evento' : `${n} eventos`}`,
      activo: estado.fecha === fecha,
      variante: 'fecha'
    });
  })
}`;
