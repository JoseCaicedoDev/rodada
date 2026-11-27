/**
 * <FilterChip> · botón de filtro con estado accesible (aria-pressed).
 * El estilo activo vive en src/styles/main.css (.chip[aria-pressed="true"]).
 */
import { html } from '../lib/html.js';

const BASE = 'chip min-h-11 cursor-pointer border border-line text-bone transition hover:border-lime';
const VARIANTES = {
  pill: 'rounded-full px-[18px] text-[15px] font-medium',
  fecha: 'rounded-[10px] px-4 font-mono text-[13px]'
};

export const FilterChip = ({ grupo, valor, etiqueta, activo, variante = 'pill' }) => html`
  <button type="button" class="${BASE} ${VARIANTES[variante]}" data-filter="${grupo}" data-value="${valor}" aria-pressed="${String(Boolean(activo))}">${etiqueta}</button>`;
