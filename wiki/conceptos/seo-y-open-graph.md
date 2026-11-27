---
tipo: "concepto"
actualizado: "2026-11-27"
---

# SEO y Open Graph

Configuración central en `site.config.js`; el `<head>` está en `index.html`; el JSON-LD en `src/lib/seo.js`; el checklist automático en `scripts/verificar-seo.mjs`.

## Diagnóstico (auditoría 2026-11-27)
- **Renderizado: sin problema.** Rodada es un sitio estático generado en el build (SSG, ver [[arquitectura-frontend]]). Googlebot recibe en el HTML inicial las 35 filas de evento, filtros, cifras y JSON-LD; JavaScript solo filtra. No hace falta SSR ni prerender adicional. La única pieza que depende de JS es la cuenta regresiva de «Próxima salida» (muestra «–» sin JS; el nombre, la fecha y el lugar sí vienen en el HTML).
- **Una sola URL indexable** (`/rodada/`). Los filtros no cambian la URL, así que no generan duplicados ni necesitan canonicals propios. Contrapartida: no hay páginas por departamento que puedan posicionar búsquedas como «carreras MTB Antioquia» (ver *Pendiente*).
- **Problemas encontrados y corregidos:**
  1. Google Fonts se cargaba con una hoja de estilo de terceros que **bloqueaba el render** (DNS + TLS a dos dominios antes de pintar el titular, que es el LCP). → Fuentes autoalojadas con `@fontsource`, solo subconjuntos latin/latin-ext, y `preload` de Space Grotesk.
  2. `sitemap.xml` usaba la **fecha del build** como `lastmod`; el cron recompila a diario, así que siempre decía «hoy» y Google termina ignorando la señal. → Ahora usa `generado` de `data/eventos.json`. Se quitó `changefreq` (Google no lo usa).
  3. El JSON-LD declaraba `availability: InStock` en cada oferta, algo que **ninguna fuente confirma** (no conocemos cupos). → Eliminado, por la regla de no inventar datos.
  4. Al JSON-LD le faltaban `description` e `image` (recomendados por Google para eventos) y no había nodos `Organization` ni `WebPage`. → Agregados (detalle abajo).
  5. Título y descripción sin las búsquedas probables al inicio. → Título nuevo: «Calendario de carreras MTB y gravel en Colombia | Rodada» (56 caracteres).
- **Limitación de la plataforma:** en un sitio de proyecto de GitHub Pages (`usuario.github.io/rodada/`) los buscadores solo leen `/robots.txt` en la **raíz del dominio**; el `robots.txt` que generamos no tiene efecto. El sitemap se debe enviar a mano en Search Console. GitHub Pages tampoco permite configurar `Cache-Control` (fija 10 min) ni cabeceras. Las dos cosas se resuelven con dominio propio (pregunta abierta en [[overview]]).

## Implementado
- `<title>` (≤ 60 caracteres), `meta description` (≤ 160), `link rel=canonical`, `robots`, `theme-color`, `lang="es-CO"`.
- **Open Graph**: `og:type`, `og:site_name`, `og:locale` (es_CO), `og:title`, `og:description`, `og:url`, `og:image` absoluta (1200×630, `public/og-image.png`) con `width`, `height`, `type` y `alt`.
- **Twitter/X**: `summary_large_image` con título, descripción, imagen y alt.
- **JSON-LD** (`@graph`, solo eventos vigentes):
  - `Organization` (Rodada, logo, repositorio en `sameAs`) → `publisher` del `WebSite`.
  - `WebPage` con `dateModified` = `generado`, imagen principal y `mainEntity` = `ItemList` ordenada de los eventos (por `@id`).
  - Un `SportsEvent` por evento: nombre, `description` (= `nota`, o una frase armada con municipio y organizador), fecha, estado (`aplazada` → `EventPostponed`), lugar con `PostalAddress` CO, `image` (la OG del sitio), organizador con `url` de Instagram cuando hay cuenta, `url` = `fuenteUrl`, `offers` solo si hay precio conocido.
  - **No se publican** `availability`, `endDate` ni `performer`: los datos no los traen. Las travesías de varios días tienen solo fecha de salida.
  - Cada `@id` (`…/rodada/#<id>`) apunta a un `<li id>` real de la página. Se escapa `<` para no cerrar el `<script>`.
- **Rendimiento (Core Web Vitals):** sin recursos de terceros; CSS ~18 KB (5 KB gzip), JS ~23 KB (7 KB gzip, `type="module"`, no bloquea); fuente del titular precargada; `font-display: swap`. Sin imágenes en la página (solo SVG en línea), así que no hay riesgo de CLS por imágenes.
- `sitemap.xml` (con `lastmod` = `generado`) y `robots.txt` generados en el build.
- Favicon SVG y `apple-touch-icon.png`.

## Checklist automático (`npm run seo`)
Corre solo después de cada `npm run build` (script `postbuild`) y por tanto en el workflow: **si falla, no se publica**. Revisa sobre `dist/index.html` lo que ve un buscador sin ejecutar JS:
- title y description con largo útil; `lang`; sin `noindex`.
- canonical absoluta = `site.siteUrl` = `og:url`; `og:image` existe en `dist/`.
- exactamente un `<h1>` y jerarquía sin saltos.
- ninguna hoja de estilo de otro dominio ni `<script>` síncrono en `<head>`; aviso si falta el `preload` de la fuente.
- JSON-LD parsea; nodos `Organization`, `WebSite`, `WebPage`; cada `SportsEvent` con `name`, `startDate`, `location.address`, `eventStatus`, `description`, `image`, `organizer`, y su ancla en la página.
- el número de filas `<li id>` prerenderizadas = el de eventos en JSON-LD.
- `<img>` con `alt` (y aviso si faltan `width`/`height`).
- `sitemap.xml` con la URL canónica; `robots.txt` sin `Disallow: /`.

## Checklist manual antes de un despliegue grande
(Lo que el script no puede ver.)
1. **Rich Results Test** de Google con la URL pública: eventos detectados, sin errores.
2. **Inspección de URLs** en Search Console → «Probar URL publicada» → ver el HTML renderizado y la captura: deben aparecer las filas del calendario.
3. **PageSpeed Insights** (móvil): LCP < 2,5 s, CLS < 0,1, INP < 200 ms. Cuando haya tráfico suficiente, mirar los datos **de campo** (CrUX) y no solo los de laboratorio.
4. Vista previa al compartir: Facebook Sharing Debugger / LinkedIn Post Inspector.
5. Si cambió el título o la estructura de títulos: revisar que el `h1` y el texto del hero sigan diciendo de qué trata la página.

## Monitorización
- **Search Console**: verificar la propiedad (prefijo de URL `https://josecaicedodev.github.io/rodada/`), enviar `sitemap.xml` y activar los correos. Vigilar *Páginas* (indexación), *Mejoras → Eventos* (si Google los muestra) y *Core Web Vitals*. **Pendiente: no está hecho.**
- El workflow ya avisa por correo si falla el build (incluido este checklist).
- Rastreo periódico (Screaming Frog, etc.) aporta poco con una sola URL; vale la pena cuando haya páginas por departamento.

## Pendiente
- Enviar el sitemap y verificar la propiedad en Search Console (lo hace JC; requiere su cuenta).
- **Páginas por departamento** (p. ej. `/rodada/antioquia/`) con su propio título, canonical, JSON-LD y entrada en el sitemap: es la mejora con más potencial de tráfico (búsquedas «carreras MTB + departamento»), pero cambia la arquitectura de una sola página. Decidir antes de implementarlo.
- El `h1` («Todas las rodadas. Una sola ruta.») es de marca y no incluye «MTB» ni «Colombia»; el párrafo del hero y el título sí. Si se quiere reforzar, ajustar el texto visible sin perder el lema ([[sistema-visual-altimetria]]).
- La imagen OG es provisional (tipografía del sistema); rehacer con Space Grotesk si se quiere mayor fidelidad de marca. También sirve como `image` de cada evento: una imagen propia por evento mejoraría la presentación en resultados, pero solo si la fuente la publica con permiso.
- Con dominio propio: el `robots.txt` pasa a funcionar y se podrían fijar cabeceras de caché.
