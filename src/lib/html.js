/**
 * Mini motor de plantillas para componentes.
 * - `html` escapa todo valor interpolado (protección XSS) salvo los ya marcados como HTML.
 * - Funciona igual en Node (prerender en el build) y en el navegador.
 */
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export const escape = valor => String(valor ?? '').replace(/[&<>"']/g, c => ESC[c]);

class Html {
  constructor(valor) { this.valor = valor; }
  toString() { return this.valor; }
}

/** Marca un string como HTML de confianza (p. ej. un SVG propio). */
export const raw = valor => new Html(String(valor));

function formatear(valor) {
  if (valor instanceof Html) return valor.valor;
  if (Array.isArray(valor)) return valor.map(formatear).join('');
  if (valor === false || valor === null || valor === undefined) return '';
  return escape(valor);
}

/** Plantilla etiquetada: html`<p>${texto}</p>` */
export function html(partes, ...valores) {
  let salida = '';
  partes.forEach((parte, i) => {
    salida += parte;
    if (i < valores.length) salida += formatear(valores[i]);
  });
  return new Html(salida);
}

/** Pinta un componente dentro de un elemento del DOM. */
export function render(elemento, componente) {
  if (elemento) elemento.innerHTML = String(componente);
}
