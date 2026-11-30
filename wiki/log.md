---
tipo: "log"
actualizado: "2026-11-27"
---

# Bitácora

Solo se agrega al final. Formato: `## [AAAA-MM-DD] operación | título`.

## [2026-11-27] decision | 5 prototipos de landing
Se exploraron 5 direcciones visuales (Altimetría, Dorsal, Mapa, Fin de semana, Cartel). Ver [[prototipos-landing]].

## [2026-11-27] decision | Se elige «Altimetría»
JC eligió la propuesta 1: perfil de ruta + filtros. Sistema visual en [[sistema-visual-altimetria]].

## [2026-11-27] ingest | Tabla de eventos (captura)
Fuente: `raw/fuentes/2026-11-27-tabla-eventos.png` → [[tabla-eventos-2026-11-27]].
Páginas creadas: 7 páginas de evento (luego reemplazadas por `data/eventos.json`), [[organizadores-y-fuentes]], [[modelo-de-datos]].
Vacíos: fila 8 («Pedaleando por un…», Mosquera, $190.000 COP, Konvoka) cortada; URL de las fuentes no visibles. Registrado en [[overview]].

## [2026-11-27] ingest | Metodología LLM Wiki (Karpathy)
Fuente: `raw/fuentes/2026-11-27-llm-wiki-karpathy.md` → [[llm-wiki-karpathy]]. Se crean `CLAUDE.md` (esquema), `AGENTS.md`, `wiki/index.md`, este log y los scripts `wiki-a-json.mjs` y `lint-wiki.mjs`.

## [2026-11-27] decision | Arquitectura: Vite + Tailwind v4 + componentes con prerender
Requisitos de JC: HTML semántico, accesibilidad, SEO, Open Graph, componentes, HTML y JS separados. Ver [[arquitectura-frontend]], [[seo-y-open-graph]], [[accesibilidad]].

## [2026-11-27] decision | Despliegue en GitHub Pages
Repositorio `JoseCaicedoDev/rodada`, workflow `.github/workflows/deploy.yml`. Ver [[despliegue-github-pages]].

## [2026-11-27] build | Primera compilación
`npm run build` OK: index.html prerenderizado (7 tarjetas, 10 filtros, JSON-LD con 8 nodos), robots.txt y sitemap.xml generados.

## [2026-11-27] decision | Automatización completa de datos
JC: «que todo sea automatizado, que no dependa de mí»; un agente externo hará scraping y verificación. Cambios:
- Fuente de verdad pasa de `wiki/eventos/*.md` a `data/eventos.json` + `data/eventos.schema.json`. Se eliminan las páginas de evento y `scripts/wiki-a-json.mjs`.
- Nuevo `scripts/validar-datos.mjs` (esquema, fechas reales, duplicados, freno de caída > 50 %) y `scripts/resumen-cambios.mjs`.
- `.github/workflows/publicar.yml` reemplaza a `deploy.yml`: push + cron diario + repository_dispatch; sin aprobación humana; anota cada cambio de datos en este log.
- El sitio se deriva por completo de los datos: perfil de temporada (`SeasonProfile`), etiqueta de temporada, fecha de actualización, ocultar pasados/cancelados.
Ver [[pipeline-de-datos]].

## [2026-11-27] decision | Ocultar llamado a organizadores
- Se retira de la landing la sección `cta-organizadores` y los enlaces «Organizadores» / «Publicar evento» del encabezado. Publicar eventos de terceros queda para el futuro; el parcial `src/partials/cta-organizadores.html` se conserva para reactivarlo.

## [2026-11-27] ingest | Datos de eventos (automático)
+7 nuevos · ~0 modificados · −0 retirados · total 7. Autor: Jose Caicedo. Commit 6449279.

## [2026-11-27] decision | Sincronización reproducible desde inventario Biker
- Se incorpora `scripts/sincronizar-biker.mjs` y `data/biker-overrides.json` para mantener un único escritor de `data/eventos.json` a partir de exportaciones JSON de `biker_competencias` (sin credenciales nuevas ni lectura directa de SQLite).
- Se sincronizan 35 eventos verificados (conservando los 7 IDs previos, con `fuenteUrl` en todos, 24 con tarifa registrada y matices documentados); `travesia-bogota-covenas-2027` se asigna a `Bogotá D.C.` por salida documentada y `transcordilleras-4-etapas-2027` queda omitido explícitamente por no tener departamento de salida confirmado.
- Actualizados [[overview]] y [[pipeline-de-datos]].

## [2026-11-27] ingest | Datos de eventos (automático)
+28 nuevos · ~7 modificados · −0 retirados · total 35. Autor: Jose Caicedo. Commit 6732c9b.

## [2026-11-27] ingest | Datos de eventos (automático)
+0 nuevos · ~1 modificados · −0 retirados · total 35. Autor: Jose Caicedo. Commit 97ed636.

## [2026-11-27] ingest | Datos de eventos (automático)
+0 nuevos · ~1 modificados · −0 retirados · total 35. Autor: Jose Caicedo. Commit c9e805e.

## [2026-11-27] decision | Filtro de fecha compacto (<select> nativo)
- Se reemplazan las filas de chips del filtro «Fecha» por un `<select>` nativo accesible (`#filter-date`) con opción inicial «Todas las fechas» y opciones cronológicas con año cuando hay varios años.
- Conserva la combinación con los chips de «Departamento», mantiene el foco con teclado sin re-renderizar el `<select>` y evita desbordes en móvil para dar protagonismo inmediato a las tarjetas.

## [2026-11-27] decision | Eventos en filas de calendario
- La cuadrícula de tarjetas se reemplaza por una lista en filas (`EventCard` + `#event-list`). Motivo: con notas largas y fuentes como «Instagram (@cuenta)», el pie horizontal comprimía el precio a ~60 px, el enlace se salía de la tarjeta y las alturas no coincidían.
- Fila: fecha | nombre, lugar y organizador | valor + nota (2 líneas en escritorio con texto completo en `title`; completa en móvil) | sello + enlace. Se descartaron «pie apilado» y «ficha con subgrid».
- Detalle en [[sistema-visual-altimetria]].

## [2026-11-27] decision | Orden fijo para `nota`
- La nota se lee como resumen: recorrido (km, desnivel, días/etapas) · modalidad · qué ofrece y tarifas · avisos (cierres, vigencias por confirmar). Antes los avisos iban primero y la distancia al final.
- 30 notas reordenadas en `data/eventos.json` y en `data/biker-overrides.json` (para que la sincronización no las revierta). Solo se reordenó lo que ya decía cada nota; la modalidad se agregó solo cuando sale del nombre del evento.
- Contrato: descripción de `nota` en `data/eventos.schema.json`, [[modelo-de-datos]] y [[pipeline-de-datos]].
- UI: el enlace a la fuente ahora parte en dos líneas en vez de desbordar la columna (p. ej. «Aventureros Colombia»).

<<<<<<< HEAD
## [2026-11-27] decision | Auditoría y mejoras de SEO técnico
- Diagnóstico: el sitio es SSG con contenido prerenderizado, así que Googlebot ya ve los eventos sin ejecutar JS. Los problemas eran otros.
- Fuentes autoalojadas (`@fontsource`, solo latin/latin-ext) en lugar de la hoja de Google Fonts, que bloqueaba el render; `preload` de Space Grotesk mediante un segundo plugin de Vite (`rodadaPrecargaFuente`). CSS final ~18 KB.
- `sitemap.xml`: `lastmod` = `generado` de los datos (antes, la fecha del build diario); sin `changefreq`.
- JSON-LD: nodos `Organization` y `WebPage` (`dateModified`, `ItemList` de eventos); cada `SportsEvent` gana `description` (= `nota`), `image` y `url` de Instagram del organizador. Se quitó `offers.availability: InStock` porque ninguna fuente lo confirma.
- Título nuevo: «Calendario de carreras MTB y gravel en Colombia | Rodada»; descripción ajustada a 149 caracteres.
- Nuevo `scripts/verificar-seo.mjs` (`npm run seo`, corre en `postbuild`): si falla, el workflow no publica.
- Hallazgo de plataforma: en GitHub Pages de proyecto el `robots.txt` no tiene efecto; el sitemap hay que enviarlo en Search Console (pendiente, JC). Detalle en [[seo-y-open-graph]].
=======
## [2026-11-27] ingest | Datos de eventos (automático)
+0 nuevos · ~30 modificados · −0 retirados · total 35. Autor: Jose Caicedo. Commit 4b056d3.
>>>>>>> f5ab906f73ab96d957ffae115f82672ca4a241a9

## [2026-11-27] ingest | Datos de eventos (automático)
+0 nuevos · ~2 modificados · −0 retirados · total 35. Autor: Jose Caicedo. Commit 747e577.

## [2026-11-27] ingest | Datos de eventos (automático)
+1 nuevos · ~0 modificados · −0 retirados · total 36. Autor: Jose Caicedo. Commit 79a9045.

## [2026-11-27] ingest | Datos de eventos (automático)
+1 nuevos · ~0 modificados · −0 retirados · total 37. Autor: Jose Caicedo. Commit 5fff79e.

## [2026-11-27] ingest | Datos de eventos (automático)
+4 nuevos · ~1 modificados · −0 retirados · total 41. Autor: Jose Caicedo. Commit d566a2d.

## [2026-11-27] ingest | Datos de eventos (automático)
+0 nuevos · ~1 modificados · −0 retirados · total 41. Autor: Jose Caicedo. Commit a799c8b.

## [2026-11-30] ingest | Datos de eventos (automático)
+0 nuevos · ~0 modificados · −0 retirados · total 41. Autor: Jose Caicedo. Commit 3188eb8.
