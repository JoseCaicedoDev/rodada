/**
 * <EventCard> · fila de un evento dentro de la lista del calendario (propuesta C, "filas de calendario").
 * Escritorio (lg+): fecha | nombre + lugar + organizador | valor + nota | sello + enlace.
 * Móvil: la fecha queda a la izquierda y el resto se apila en la segunda columna.
 * Props: un objeto evento (contrato en data/eventos.schema.json).
 */
import { html } from '../lib/html.js';
import { aFecha, etiquetaLarga, etiquetaMes } from '../lib/fechas.js';
import { textoValor } from '../lib/eventos.js';
import { IconCheck, IconPin, IconExternal } from './icons.js';

const DIAS = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB'];

/** "Instagram (@cuenta)" → "Instagram": el enlace no necesita repetir la cuenta, ya está en la fila. */
const fuenteCorta = fuente => fuente.replace(/\s*\(.*\)\s*$/, '') || fuente;

function Sello(estado) {
  if (estado === 'verificada') {
    return html`<span class="inline-flex items-center gap-1.5 text-xs text-fog"><span class="text-lime">${IconCheck}</span>Verificado</span>`;
  }
  if (estado === 'aplazada') {
    return html`<span class="rounded-full border border-[#FFB238] px-2.5 py-0.5 text-xs font-bold text-[#FFB238]">Aplazado</span>`;
  }
  return '';
}

function EnlaceFuente(e) {
  if (!e.fuenteUrl) {
    return html`<span class="text-sm text-mute">Fuente: ${e.fuente}</span>`;
  }
  return html`<a href="${e.fuenteUrl}" target="_blank" rel="noopener noreferrer"
      class="inline-flex min-h-11 max-w-full items-center gap-1.5 font-bold text-lime hover:text-lime-soft lg:text-right"
      aria-label="Ver ${e.nombre} en ${e.fuente} (abre en una pestaña nueva)"><span class="min-w-0 [overflow-wrap:anywhere]">${fuenteCorta(e.fuente)}</span>${IconExternal}</a>`;
}

function Fecha(iso) {
  const d = aFecha(iso);
  return html`<time datetime="${iso}" title="${etiquetaLarga(iso)}" class="grid justify-items-start font-mono leading-tight">
      <span class="text-xs tracking-[0.1em] text-fog">${DIAS[d.getUTCDay()]}</span>
      <span class="text-[32px] font-bold text-lime tabular-nums">${String(d.getUTCDate()).padStart(2, '0')}</span>
      <span class="text-xs tracking-[0.1em] text-fog">${etiquetaMes(iso)}</span>
    </time>`;
}

export function EventCard(e) {
  return html`
    <li id="${e.id}">
      <article class="grid grid-cols-[64px_minmax(0,1fr)] items-start gap-x-4 gap-y-3 px-5 py-5 transition hover:bg-ridge lg:grid-cols-[88px_minmax(0,1fr)_minmax(0,260px)_150px] lg:items-center lg:gap-6 lg:px-6" aria-labelledby="${e.id}-titulo">
        ${Fecha(e.fecha)}
        <div class="grid min-w-0 gap-1.5">
          <h3 id="${e.id}-titulo" class="text-xl font-bold leading-tight [text-wrap:balance]">${e.nombre}</h3>
          <p class="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-sm text-mute">
            <span class="inline-flex items-center gap-2 text-[#D8DACF]">${IconPin}<span>${e.municipio}, ${e.departamento}</span></span>
            <span class="[overflow-wrap:anywhere]">${e.organizador}${e.instagram && html` · <span class="font-mono">${e.instagram}</span>`}</span>
          </p>
        </div>
        <div class="col-start-2 grid min-w-0 gap-1 lg:col-start-auto">
          <p class="font-bold tabular-nums">${textoValor(e)}</p>
          ${e.nota && html`<p class="text-[13px] lg:line-clamp-2 text-mute" title="${e.nota}">${e.nota}</p>`}
        </div>
        <div class="col-start-2 grid min-w-0 justify-items-start gap-0.5 lg:col-start-auto lg:justify-items-end">
          ${Sello(e.estado)}
          ${EnlaceFuente(e)}
        </div>
      </article>
    </li>`;
}
