# Rodada

Centralizador de carreras de **MTB, gravel y travesías en Colombia**: un solo calendario verificado con fecha, lugar, organizador y enlace a la fuente oficial.

🌐 **Sitio:** https://josecaicedodev.github.io/rodada/

## Stack

- **Vite 8** + **Tailwind CSS 4** (sin framework JS)
- Componentes JS puros en `src/components/` y secciones HTML en `src/partials/`, ensamblados y **prerenderizados en el build** (el HTML llega completo: bueno para SEO y para quien navega sin JS)
- SEO: metadatos, canonical, Open Graph, Twitter Card, JSON-LD `SportsEvent`, `sitemap.xml` y `robots.txt` generados
- Accesibilidad: HTML semántico, landmarks, skip link, `aria-pressed` en filtros, foco visible, contraste AA, `prefers-reduced-motion`
- Despliegue automático a **GitHub Pages** con GitHub Actions

## Empezar

```bash
npm install
npm run dev        # http://localhost:5173/rodada/
npm run build      # genera dist/
npm run preview    # sirve dist/
```

Requiere Node.js 20.19 o superior.

## Datos: 100 % automáticos

`data/eventos.json` es la base de datos del sitio. Lo escribe un **agente externo** (scraping + verificación) y GitHub Actions hace de backend:

```
agente → data/eventos.json → push a main → validar → compilar → GitHub Pages → registrar en wiki/log.md
cron diario (00:17 Colombia) → recompila: retira eventos pasados y actualiza «próxima salida»
```

- Contrato: [`data/eventos.schema.json`](data/eventos.schema.json) y [`wiki/conceptos/pipeline-de-datos.md`](wiki/conceptos/pipeline-de-datos.md).
- Si los datos no pasan la validación, **no se publica** y el sitio conserva la última versión buena (GitHub avisa por correo).
- Freno de seguridad: si desaparece más del 50 % de los eventos futuros, se bloquea salvo que el commit diga `[forzar-datos]`.
- Probar en local: `npm run validar`.

## Wiki del proyecto (patrón LLM Wiki)

El conocimiento del proyecto (fuentes, eventos, decisiones de diseño y arquitectura) se mantiene en `wiki/` siguiendo el patrón [LLM Wiki](raw/fuentes/2026-11-27-llm-wiki-karpathy.md):

- `raw/` — fuentes originales, inmutables
- `wiki/` — páginas que mantiene el agente; empieza por [`wiki/index.md`](wiki/index.md)
- `CLAUDE.md` — el esquema: convenciones y flujos *ingest / query / lint*

Se puede abrir la carpeta del repositorio como bóveda de **Obsidian** para navegar los enlaces y el grafo.

## Estructura

```
index.html            Shell con <head> SEO/OG e includes de secciones
site.config.js        Dominio, ruta base y textos de metadatos
data/                 eventos.json (lo escribe el agente) + eventos.schema.json
src/
  components/         EventCard, EventList, FilterChip, FilterGroup, NextRide, SeasonProfile, icons
  partials/           site-header, hero, perfil-temporada, resumen, calendario, cta-organizadores, site-footer
  lib/                html (plantillas con escape), fechas, eventos, seo
  styles/main.css     Tailwind v4 + tokens
  main.js             interacción (filtros, cuenta regresiva)
plugins/rodada-html.js  includes, tokens {{ }}, prerender, JSON-LD, sitemap/robots
scripts/              validar-datos.mjs, resumen-cambios.mjs, lint-wiki.mjs
public/               favicon.svg, og-image.png, apple-touch-icon.png
raw/  wiki/           base de conocimiento
.github/workflows/publicar.yml
```

## GitHub Pages (una sola vez)

En el repositorio: **Settings → Pages → Build and deployment → Source: GitHub Actions**. Desde ahí, cada push a `main` y el cron diario publican el sitio solos.

Para el agente de datos: crea un *fine-grained token* (Settings → Developer settings → Personal access tokens) con acceso solo a este repositorio y permiso **Contents: Read and write**.

Si cambias el nombre del repositorio o usas un dominio propio, ajusta `base` y `origin` en `site.config.js`.
