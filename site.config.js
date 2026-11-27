/**
 * Configuración global del sitio (SEO, Open Graph, despliegue).
 * Un solo lugar para cambiar dominio, textos de metadatos o ruta base.
 * Documentación: wiki/conceptos/seo-y-open-graph.md
 */
const origin = 'https://josecaicedodev.github.io';
const base = '/rodada/'; // GitHub Pages de proyecto: https://<usuario>.github.io/<repo>/

export default {
  name: 'Rodada',
  title: 'Rodada · Calendario de MTB y travesías en Colombia',
  description:
    'Carreras de MTB, gravel y travesías de todo Colombia en un solo calendario verificado. Fechas, lugares, organizadores y enlace a la fuente oficial.',
  locale: 'es_CO',
  themeColor: '#0E0F0C',
  base,
  origin,
  siteUrl: origin + base,
  ogImage: 'og-image.png',
  ogImageAlt: 'Rodada: todas las rodadas, una sola ruta. Calendario ciclista de Colombia.',
  repo: 'https://github.com/JoseCaicedoDev/rodada'
};
