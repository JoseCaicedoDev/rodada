/**
 * Punto de entrada del navegador.
 * El HTML ya llega renderizado desde el build; aquí solo se conecta la interacción.
 */
import datos from '../data/eventos.json';
import { render } from './lib/html.js';
import { vigentes, filtrar, fechasUnicas } from './lib/eventos.js';
import { EventList } from './components/EventList.js';
import { DepartmentFilters, DateFilters } from './components/FilterGroup.js';
import { mountNextRide } from './components/NextRide.js';

// Se filtran también aquí: si el sitio lleva días sin recompilar, los eventos pasados no se muestran.
const eventos = vigentes(datos.eventos ?? []);
const estado = { departamento: 'Todos', fecha: null };
const $ = sel => document.querySelector(sel);

const selectFecha = $('#filter-date');

function sincronizarOpcionesFecha() {
  if (!selectFecha) return;
  const esperadas = ['', ...fechasUnicas(eventos)];
  const actuales = [...selectFecha.options].map(o => o.value);
  const iguales = esperadas.length === actuales.length && esperadas.every((v, i) => v === actuales[i]);
  if (!iguales) {
    render(selectFecha, DateFilters(eventos, estado));
  }
  selectFecha.value = estado.fecha ?? '';
  selectFecha.dataset.active = String(Boolean(estado.fecha));
}

function actualizarCalendario({ actualizarDeps = true } = {}) {
  if (actualizarDeps) {
    render($('#filter-dep'), DepartmentFilters(eventos, estado));
  }
  if (selectFecha) {
    selectFecha.value = estado.fecha ?? '';
    selectFecha.dataset.active = String(Boolean(estado.fecha));
  }

  const lista = filtrar(eventos, estado);
  render($('#event-list'), EventList(lista));
  $('#count').textContent = lista.length;
  $('#empty').hidden = lista.length > 0;
}

sincronizarOpcionesFecha();

// Delegación de eventos para chips de departamento y cambio en el select nativo de fecha.
const filtros = $('#filtros');
filtros?.addEventListener('submit', ev => ev.preventDefault());
filtros?.addEventListener('click', ev => {
  const chip = ev.target.closest('button[data-filter]');
  if (!chip) return;
  const { filter, value } = chip.dataset;

  if (filter === 'departamento') estado.departamento = value;

  actualizarCalendario({ actualizarDeps: true });
  // Re-render reemplaza los botones: devolvemos el foco al chip pulsado.
  filtros.querySelector(`button[data-filter="${filter}"][data-value="${CSS.escape(value)}"]`)?.focus();
});

selectFecha?.addEventListener('change', () => {
  estado.fecha = selectFecha.value || null;
  // No re-renderizamos el <select> para conservar el foco nativo con teclado.
  actualizarCalendario({ actualizarDeps: false });
});

mountNextRide($('#proxima-salida'), eventos);
