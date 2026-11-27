/**
 * Datos estructurados schema.org (JSON-LD) para que buscadores entiendan
 * el sitio y cada evento deportivo. Se inyecta en <head> durante el build.
 * Documentación: wiki/conceptos/seo-y-open-graph.md
 */
function evento(e, site) {
  const nodo = {
    '@type': 'SportsEvent',
    '@id': `${site.siteUrl}#${e.id}`,
    name: e.nombre,
    sport: 'Ciclismo',
    startDate: e.fecha,
    eventStatus: e.estado === 'aplazada' ? 'https://schema.org/EventPostponed' : 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: {
      '@type': 'Place',
      name: e.municipio,
      address: {
        '@type': 'PostalAddress',
        addressLocality: e.municipio,
        addressRegion: e.departamento,
        addressCountry: 'CO'
      }
    },
    organizer: { '@type': 'Organization', name: e.organizador }
  };
  if (e.fuenteUrl) nodo.url = e.fuenteUrl;
  if (e.precioCop !== null && e.precioCop !== undefined) {
    nodo.isAccessibleForFree = e.precioCop === 0;
    nodo.offers = {
      '@type': 'Offer',
      price: e.precioCop,
      priceCurrency: 'COP',
      availability: 'https://schema.org/InStock',
      ...(e.fuenteUrl ? { url: e.fuenteUrl } : {})
    };
  }
  return nodo;
}

export function jsonLd(eventos, site) {
  const grafo = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${site.siteUrl}#website`,
        name: site.name,
        url: site.siteUrl,
        description: site.description,
        inLanguage: 'es-CO'
      },
      ...eventos.map(e => evento(e, site))
    ]
  };
  // Evita que "</script>" dentro de un texto cierre la etiqueta.
  return JSON.stringify(grafo).replace(/</g, '\\u003c');
}
