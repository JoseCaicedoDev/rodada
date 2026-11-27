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

## Agregar o editar un evento

Los datos viven en la wiki, no en el código:

1. Crea o edita `wiki/eventos/<id>.md` (copia una existente; formato en `wiki/conceptos/modelo-de-datos.md`).
2. `npm run datos` → regenera `src/data/eventos.json`.
3. `npm run build` (falla si el JSON y la wiki no coinciden).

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
src/
  components/         EventCard, EventList, FilterChip, FilterGroup, NextRide, icons
  partials/           site-header, hero, perfil-temporada, resumen, calendario, cta-organizadores, site-footer
  lib/                html (plantillas con escape), fechas, eventos, seo
  data/eventos.json   generado desde wiki/eventos
  styles/main.css     Tailwind v4 + tokens
  main.js             interacción (filtros, cuenta regresiva)
plugins/rodada-html.js  includes, tokens {{ }}, prerender, JSON-LD, sitemap/robots
scripts/              wiki-a-json.mjs, lint-wiki.mjs
public/               favicon.svg, og-image.png, apple-touch-icon.png
raw/  wiki/           base de conocimiento
.github/workflows/deploy.yml
```

## GitHub Pages (una sola vez)

En el repositorio: **Settings → Pages → Build and deployment → Source: GitHub Actions**. Desde ahí, cada `git push` a `main` publica el sitio.

Si cambias el nombre del repositorio o usas un dominio propio, ajusta `base` y `origin` en `site.config.js`.
