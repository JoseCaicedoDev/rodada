/**
 * <EventCard> · tarjeta de un evento dentro de la lista del calendario.
 * Props: un objeto evento (contrato en data/eventos.schema.json).
 */
import { html } from '../lib/html.js';
import { etiquetaLarga } from '../lib/fechas.js';
import { textoValor } from '../lib/eventos.js';
import { IconCheck, IconPin, IconExternal } from './icons.js';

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
      class="inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap font-bold text-lime hover:text-lime-soft"
      aria-label="Ver ${e.nombre} en ${e.fuente} (abre en una pestaña nueva)">${e.fuente} ${IconExternal}</a>`;
}

export function EventCard(e) {
  return html`
    <li id="${e.id}">
      <article class="flex h-full flex-col gap-3.5 rounded-[18px] border border-line bg-panel p-6 transition hover:border-lime/60" aria-labelledby="${e.id}-titulo">
        <header class="flex items-center justify-between gap-3">
          <time datetime="${e.fecha}" class="font-mono text-[13px] tracking-[0.08em] text-lime">${etiquetaLarga(e.fecha)}</time>
          ${Sello(e.estado)}
        </header>
        <h3 id="${e.id}-titulo" class="text-[26px] font-bold leading-tight">${e.nombre}</h3>
        <p class="flex items-center gap-2 text-[#D8DACF]">${IconPin}<span>${e.municipio}, ${e.departamento}</span></p>
        <p class="text-sm text-mute">${e.organizador}${e.instagram && html` · <span class="font-mono">${e.instagram}</span>`}</p>
        <footer class="mt-auto flex items-center justify-between gap-3 border-t border-line2 pt-3.5">
          <div>
            <p class="font-bold">${textoValor(e)}</p>
            ${e.nota && html`<p class="mt-0.5 text-[13px] text-mute">${e.nota}</p>`}
          </div>
          ${EnlaceFuente(e)}
        </footer>
      </article>
    </li>`;
}
