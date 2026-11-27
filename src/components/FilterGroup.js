/**
 * Grupos de filtros del calendario.
 *  - DepartmentFilters: "Todos" + un chip por departamento con eventos.
 *  - DateFilters: opciones <option> cronológicas para el <select> compacto de fecha.
 */
import { html, raw } from '../lib/html.js';
import { etiquetaCorta, etiquetaLarga } from '../lib/fechas.js';
import { departamentos, fechasUnicas } from '../lib/eventos.js';
import { FilterChip } from './FilterChip.js';

export const DepartmentFilters = (eventos, estado) => html`${
  ['Todos', ...departamentos(eventos)].map(dep =>
    FilterChip({ grupo: 'departamento', valor: dep, etiqueta: dep, activo: estado.departamento === dep })
  )
}`;

export const DateFilters = (eventos, estado) => {
  const fechas = fechasUnicas(eventos);
  const variosAnios = new Set(fechas.map(f => f.slice(0, 4))).size > 1;
  return html`
    <option value=""${!estado.fecha ? raw(' selected') : ''}>Todas las fechas</option>${
    fechas.map(fecha => {
      const n = eventos.filter(e => e.fecha === fecha).length;
      const etiqueta = variosAnios ? etiquetaLarga(fecha) : etiquetaCorta(fecha);
      return html`
    <option value="${fecha}"${estado.fecha === fecha ? raw(' selected') : ''}>${etiqueta} · ${n === 1 ? '1 evento' : `${n} eventos`}</option>`;
    })
  }`;
};
