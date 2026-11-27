/**
 * <NextRide> · tarjeta "Próxima salida" con cuenta regresiva.
 * El nombre, la fecha y el lugar llegan prerenderizados desde el build;
 * en el navegador se recalculan con la hora real y se actualiza cada hora.
 */
import { etiquetaCorta, diasHasta } from '../lib/fechas.js';
import { proximo } from '../lib/eventos.js';

export function mountNextRide(raiz, eventos) {
  if (!raiz) return;
  const $ = sel => raiz.querySelector(sel);

  function pintar() {
    const prox = proximo(eventos);
    if (!prox) {
      $('[data-next="dias"]').textContent = '–';
      $('[data-next="etiqueta-dias"]').textContent = '';
      $('[data-next="nombre"]').textContent = 'Pronto anunciaremos nuevas fechas';
      $('[data-next="detalle"]').hidden = true;
      return;
    }
    const dias = diasHasta(prox.fecha);
    $('[data-next="dias"]').textContent = dias;
    $('[data-next="etiqueta-dias"]').textContent = dias === 1 ? 'día para rodar' : 'días para rodar';
    $('[data-next="nombre"]').textContent = prox.nombre;
    const fecha = $('[data-next="fecha"]');
    fecha.textContent = etiquetaCorta(prox.fecha);
    fecha.setAttribute('datetime', prox.fecha);
    $('[data-next="lugar"]').textContent = `${prox.municipio}, ${prox.departamento}`;
  }

  pintar();
  setInterval(pintar, 60 * 60 * 1000);
}
