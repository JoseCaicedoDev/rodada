---
tipo: "concepto"
actualizado: "2026-11-27"
---

# Arquitectura frontend

## Requisitos (JC, 2026-11-27)
HTML semántico · accesibilidad · SEO · Open Graph · HTML y JS separados · componentes fáciles de administrar · Tailwind CSS · GitHub Pages.

## Decisión
**Vite 8 + Tailwind CSS 4, sin framework JS**, con un plugin propio (`plugins/rodada-html.js`) que ensambla y **prerenderiza** el HTML en el build. El mismo archivo exporta `rodadaPrecargaFuente()`, un segundo plugin (`order: 'post'`) que agrega el `preload` de la fuente con su nombre con hash. Después del build, `scripts/verificar-seo.mjs` revisa el HTML final ([[seo-y-open-graph]]).

Por qué: un sitio de contenido no necesita React/Vue; con prerender el HTML llega completo a buscadores y redes (bueno para [[seo-y-open-graph]]), funciona sin JS y pesa poco (≈4 KB CSS + 3 KB JS comprimidos). Vite da servidor de desarrollo, empaquetado con hash y `base` para Pages.

## Piezas
| Capa | Carpeta | Responsabilidad |
|---|---|---|
| Shell | `index.html` | `<head>` con SEO/OG + `<!-- @include -->` de secciones |
| Secciones | `src/partials/*.html` | Encabezado, hero, perfil, resumen, calendario, CTA, pie |
| Componentes | `src/components/*.js` | Funciones puras que devuelven HTML escapado: `EventCard`, `EventList`, `FilterChip`, `FilterGroup`, `SeasonProfile` (perfil SVG generado desde las fechas); `NextRide` (montaje en DOM); `icons` |
| Lógica | `src/lib/*.js` | `html` (plantillas + escape), `fechas`, `eventos` (vigentes, filtrar, resumen, próximo, etiqueta de temporada, texto de valor), `seo` (JSON-LD) |
| Datos | `data/eventos.json` + `eventos.schema.json` | Escritos por el agente, validados en CI ([[modelo-de-datos]], [[pipeline-de-datos]]) |
| Interacción | `src/main.js` | Delegación de clics en filtros, re-render, foco, cuenta regresiva |
| Config | `site.config.js` | Dominio, `base`, textos SEO |

## Sintaxis del plugin
- `<!-- @include archivo.html -->` → inserta un parcial.
- `{{ site.title }}`, `{{ stats.total }}`, `{{ temporada.etiqueta }}`, `{{ datos.actualizado }}`, `{{ proxima.nombre }}` → valores escapados.
- `<!-- @render eventos | filtros-departamento | filtros-fecha | perfil | aviso-vacio | json-ld -->` → salida de componentes.
- Un token o `@render` desconocido **rompe el build** a propósito.

## Mismo componente en build y navegador
Los componentes no tocan el DOM: devuelven un objeto HTML. El plugin los ejecuta en Node para el HTML inicial y `main.js` los vuelve a ejecutar al filtrar. Una sola fuente de marcado, sin duplicar plantillas.

## Cómo agregar
- **Sección**: crear `src/partials/nueva.html` y añadir `<!-- @include nueva.html -->` en `index.html`.
- **Componente**: `src/components/Nuevo.js` exporta una función `(props) => html\`...\``; si se prerenderiza, registrarlo en `RENDERS` del plugin.
- **Token**: añadirlo al objeto que devuelve `contexto()` en el plugin.

Relacionado: [[sistema-visual-altimetria]], [[accesibilidad]], [[despliegue-github-pages]].
