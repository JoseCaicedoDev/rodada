/**
 * Configuración global del sitio (SEO, Open Graph, despliegue).
 * Un solo lugar para cambiar dominio, textos de metadatos o ruta base.
 * Documentación: wiki/conceptos/seo-y-open-graph.md
 */
const origin = 'https://jose.caicedo.dev';
const base = '/rodada/'; // GitHub Pages con dominio personalizado (redirige desde josecaicedodev.github.io/rodada/)

export default {
  name: 'Rodada',
  // Título ≤ 60 caracteres y descripción ≤ 160: lo que Google muestra sin recortar.
  // Las palabras clave ("carreras MTB", "gravel", "Colombia") van al inicio; la marca, al final.
  title: 'Calendario de carreras MTB y gravel en Colombia | Rodada',
  description:
    'Carreras de MTB, gravel y travesías de todo Colombia en un calendario verificado: fecha, municipio, organizador, precio y enlace a la fuente oficial.',
  locale: 'es_CO',
  themeColor: '#0E0F0C',
  base,
  origin,
  siteUrl: origin + base,
  ogImage: 'og-image.png',
  ogImageAlt: 'Rodada: todas las rodadas, una sola ruta. Calendario ciclista de Colombia.',
  repo: 'https://github.com/JoseCaicedoDev/rodada'
};
