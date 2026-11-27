/**
 * <SeasonProfile> · la temporada dibujada como perfil de altimetría.
 * Se genera a partir de los eventos: eje X = días del rango (mes del primer evento
 * al mes del último); cada fecha con eventos es una cima, más alta cuantos más eventos tenga.
 */
import { html, raw } from '../lib/html.js';
import { inicioMes, finMes, diasEntre, etiquetaMes, etiquetaNatural } from '../lib/fechas.js';
import { fechasUnicas } from '../lib/eventos.js';

const W = 1200, H = 220, MARGEN = 20;

export function SeasonProfile(eventos) {
  const fechas = fechasUnicas(eventos);

  if (!fechas.length) {
    return html`<figure>
      <svg role="img" aria-label="Aún no hay eventos publicados" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" class="block h-[140px] w-full sm:h-[200px]">
        <path d="M0 200 L${W} 200" fill="none" stroke="#3A3C34" stroke-width="2" vector-effect="non-scaling-stroke"/>
      </svg>
    </figure>`;
  }

  const desde = inicioMes(fechas[0]);
  const hasta = finMes(fechas[fechas.length - 1]);
  const span = Math.max(1, diasEntre(desde, hasta));
  const x = iso => MARGEN + (diasEntre(desde, iso) / span) * (W - 2 * MARGEN);

  const cimas = fechas.map(f => {
    const n = eventos.filter(e => e.fecha === f).length;
    return { f, n, x: x(f), y: 62 - Math.min(n - 1, 3) * 12 };
  });

  // Polilínea: inicio → (valle, cima)… → final. Valles deterministas para que el build sea estable.
  const puntos = [[0, 200]];
  cimas.forEach((c, i) => {
    const prevX = i === 0 ? 0 : cimas[i - 1].x;
    const dx = c.x - prevX;
    if (dx > 120) {
      // Tramo largo: lomas intermedias (alturas deterministas) para que se lea como cordillera.
      const tramos = Math.floor(dx / 90);
      for (let k = 1; k <= tramos; k++) {
        const py = k % 2 ? 150 + ((i * 37 + k * 23) % 28) : 108 + ((i * 29 + k * 17) % 32);
        puntos.push([prevX + (dx * k) / (tramos + 1), py]);
      }
    } else if (dx > 24) {
      puntos.push([prevX + dx / 2, Math.min(150, Math.max(c.y, cimas[i - 1]?.y ?? 150) + 30)]);
    }
    puntos.push([c.x, c.y]);
  });
  puntos.push([W, 150]);

  const linea = puntos.map(([px, py], i) => `${i ? 'L' : 'M'}${px.toFixed(1)} ${py.toFixed(1)}`).join(' ');
  const relleno = `${linea} L${W} ${H} L0 ${H} Z`;
  const descripcion = `Perfil de la temporada de ${etiquetaMes(desde).toLowerCase()} a ${etiquetaMes(hasta).toLowerCase()}. Las cimas marcan los días con eventos: ${fechas.map(etiquetaNatural).join(', ')}.`;

  // Meses del rango para el pie
  const meses = [];
  for (let m = desde; m <= hasta; ) {
    meses.push(etiquetaMes(m));
    const d = new Date(`${m}T12:00:00Z`);
    m = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1)).toISOString().slice(0, 10);
  }

  return html`<figure>
    <svg role="img" aria-labelledby="perfil-desc" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" class="block h-[140px] w-full sm:h-[200px]">
      <desc id="perfil-desc">${descripcion}</desc>
      <path d="${relleno}" fill="#1C1F14"/>
      <path d="${linea}" fill="none" stroke="#C8FF3A" stroke-width="2.5" vector-effect="non-scaling-stroke"/>
      <g fill="#0E0F0C" stroke="#C8FF3A" stroke-width="3" vector-effect="non-scaling-stroke">
        ${cimas.map(c => raw(`<circle cx="${c.x.toFixed(1)}" cy="${c.y}" r="6"/>`))}
      </g>
    </svg>
    <figcaption class="flex justify-between border-t border-line pt-2.5 font-mono text-xs text-mute">
      ${meses.map(m => html`<span>${m}</span>`)}
    </figcaption>
  </figure>`;
}
