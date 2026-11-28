/**
 * Datos estructurados schema.org (JSON-LD) para que buscadores entiendan
 * el sitio y cada evento deportivo. Se inyecta en <head> durante el build.
 *
 * Regla de la casa: solo se publica lo que dice la fuente. Por eso no hay
 * `availability` (no conocemos cupos), ni `endDate` (las travesías de varios
 * días no traen fecha de cierre en los datos), ni precios inventados.
 *
 * Documentación: wiki/conceptos/seo-y-open-graph.md
 */
const instagramUrl = cuenta => (cuenta ? `https://www.instagram.com/${cuenta.replace(/^@/, '')}/` : null);

function evento(e, site) {
  const organizador = { '@type': 'Organization', name: e.organizador };
  const ig = instagramUrl(e.instagram);
  if (ig) organizador.url = ig;

  const nodo = {
    '@type': 'SportsEvent',
    '@id': `${site.siteUrl}#${e.id}`,
    name: e.nombre,
    description: e.nota || `${e.nombre} en ${e.municipio}, ${e.departamento}. Organiza ${e.organizador}.`,
    sport: 'Ciclismo',
    startDate: e.fecha,
    eventStatus: e.estado === 'aplazada' ? 'https://schema.org/EventPostponed' : 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    image: `${site.siteUrl}${site.ogImage}`,
    inLanguage: 'es-CO',
    location: {
      '@type': 'Place',
      name: `${e.municipio}, ${e.departamento}`,
      address: {
        '@type': 'PostalAddress',
        addressLocality: e.municipio,
        addressRegion: e.departamento,
        addressCountry: 'CO'
      }
    },
    organizer: organizador
  };
  if (e.fuenteUrl) nodo.url = e.fuenteUrl;
  const vigenciaSinConfirmar = /\b(?:vigencia por confirmar|por reconfirmar)\b/i.test(e.nota || '');
  if (e.precioCop !== null && e.precioCop !== undefined && !vigenciaSinConfirmar) {
    nodo.isAccessibleForFree = e.precioCop === 0;
    nodo.offers = {
      '@type': 'Offer',
      price: e.precioCop,
      priceCurrency: 'COP',
      ...(e.fuenteUrl ? { url: e.fuenteUrl } : {})
    };
  }
  return nodo;
}

/**
 * @param eventos  eventos vigentes (ya filtrados y ordenados)
 * @param site     site.config.js
 * @param generado fecha ISO en que el agente de datos generó eventos.json
 */
export function jsonLd(eventos, site, generado) {
  const org = `${site.siteUrl}#organizacion`;
  const web = `${site.siteUrl}#website`;
  const grafo = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': org,
        name: site.name,
        url: site.siteUrl,
        logo: `${site.siteUrl}apple-touch-icon.png`,
        sameAs: [site.repo]
      },
      {
        '@type': 'WebSite',
        '@id': web,
        name: site.name,
        url: site.siteUrl,
        description: site.description,
        inLanguage: 'es-CO',
        publisher: { '@id': org }
      },
      {
        '@type': 'WebPage',
        '@id': `${site.siteUrl}#pagina`,
        url: site.siteUrl,
        name: site.title,
        description: site.description,
        inLanguage: 'es-CO',
        isPartOf: { '@id': web },
        primaryImageOfPage: { '@type': 'ImageObject', url: `${site.siteUrl}${site.ogImage}`, width: 1200, height: 630 },
        ...(generado ? { dateModified: generado } : {}),
        mainEntity: {
          '@type': 'ItemList',
          name: 'Calendario de carreras MTB, gravel y travesías en Colombia',
          numberOfItems: eventos.length,
          itemListOrder: 'https://schema.org/ItemListOrderAscending',
          itemListElement: eventos.map((e, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@id': `${site.siteUrl}#${e.id}` } }))
        }
      },
      ...eventos.map(e => evento(e, site))
    ]
  };
  // Evita que "</script>" dentro de un texto cierre la etiqueta.
  return JSON.stringify(grafo).replace(/</g, '\\u003c');
}
