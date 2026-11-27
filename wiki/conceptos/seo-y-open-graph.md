---
tipo: "concepto"
actualizado: "2026-11-27"
---

# SEO y Open Graph

Configuración central en `site.config.js`; el `<head>` está en `index.html`.

## Implementado
- `<title>`, `meta description`, `link rel=canonical` (URL de GitHub Pages), `robots`, `theme-color`, `lang="es-CO"`.
- **Open Graph**: `og:type`, `og:site_name`, `og:locale` (es_CO), `og:title`, `og:description`, `og:url`, `og:image` absoluta (1200×630, `public/og-image.png`) con `width`, `height`, `type` y `alt`.
- **Twitter/X**: `summary_large_image` con título, descripción, imagen y alt.
- **JSON-LD** (solo eventos vigentes; `aplazada` → `EventPostponed`) (`src/lib/seo.js`): `@graph` con `WebSite` + un `SportsEvent` por evento (fecha, lugar con `PostalAddress` CO, organizador, `offers` solo si hay precio conocido, `isAccessibleForFree`). Se escapa `<` para no cerrar el `<script>`.
- **Contenido prerenderizado**: tarjetas, filtros y cifras están en el HTML inicial (ver [[arquitectura-frontend]]).
- `sitemap.xml` y `robots.txt` generados en el build.
- Favicon SVG y `apple-touch-icon.png`.

## Verificar después de publicar
- Rich Results Test de Google con la URL pública.
- Facebook Sharing Debugger / LinkedIn Post Inspector para la vista previa OG.
- Enviar `sitemap.xml` en Google Search Console.

## Pendiente
- Cuando exista `fuenteUrl`, el JSON-LD lo agrega como `url` del evento y de la oferta.
- La imagen OG es provisional (tipografía del sistema); rehacer con Space Grotesk si se quiere mayor fidelidad de marca ([[sistema-visual-altimetria]]).
