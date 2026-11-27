/**
 * Punto de entrada del navegador.
 * El HTML ya llega renderizado desde el build; aquí solo se conecta la interacción.
 */
import datos from '../data/eventos.json';
import { render } from './lib/html.js';
import { vigentes, filtrar } from './lib/eventos.js';
import { EventList } from './components/EventList.js';
import { DepartmentFilters, DateFilters } from './components/FilterGroup.js';
import { mountNextRide } from './components/NextRide.js';

// Se filtran también aquí: si el sitio lleva días sin recompilar, los eventos pasados no se muestran.
const eventos = vigentes(datos.eventos ?? []);
const estado = { departamento: 'Todos', fecha: null };
const $ = sel => document.querySelector(sel);

function actualizarCalendario() {
  render($('#filter-dep'), DepartmentFilters(eventos, estado));
  render($('#filter-date'), DateFilters(eventos, estado));

  const lista = filtrar(eventos, estado);
  render($('#event-list'), EventList(lista));
  $('#count').textContent = lista.length;
  $('#empty').hidden = lista.length > 0;
}

// Delegación de eventos: un solo listener para todos los chips.
const filtros = $('#filtros');
filtros?.addEventListener('submit', ev => ev.preventDefault());
filtros?.addEventListener('click', ev => {
  const chip = ev.target.closest('button[data-filter]');
  if (!chip) return;
  const { filter, value } = chip.dataset;

  if (filter === 'departamento') estado.departamento = value;
  if (filter === 'fecha') estado.fecha = estado.fecha === value ? null : value;

  actualizarCalendario();
  // Re-render reemplaza los botones: devolvemos el foco al chip pulsado.
  filtros.querySelector(`button[data-filter="${filter}"][data-value="${CSS.escape(value)}"]`)?.focus();
});

mountNextRide($('#proxima-salida'), eventos);
