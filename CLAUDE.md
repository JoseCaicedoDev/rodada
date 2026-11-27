# CLAUDE.md — esquema del proyecto Rodada

Este archivo le dice al agente (Claude Code, Codex vía `AGENTS.md`, etc.) cómo está organizado el proyecto y qué flujos seguir. Se co-evoluciona con JC: si una convención cambia, se actualiza aquí y se anota en `wiki/log.md`.

Rodada es un **centralizador de carreras MTB, gravel y travesías en Colombia**. El repositorio tiene dos mitades que se alimentan entre sí:

1. **Conocimiento** (patrón *LLM Wiki*, ver `raw/fuentes/2026-11-27-llm-wiki-karpathy.md`): `raw/` → `wiki/`.
2. **Producto** (landing estática): `src/` + `index.html`, compilada con Vite y publicada en GitHub Pages.

El puente es `wiki/eventos/*.md`: su frontmatter es la **fuente de verdad de los datos** y `src/data/eventos.json` se deriva de ahí con `npm run datos`.

## Estructura

```
raw/                 Fuentes inmutables (capturas, tablas, documentos). El agente NUNCA las modifica.
  fuentes/           Nombre: AAAA-MM-DD-descripcion.ext
wiki/                Capa que mantiene el agente. JC la lee (Obsidian recomendado); el agente la escribe.
  index.md           Catálogo de TODAS las páginas por categoría, con resumen de una línea.
  log.md             Bitácora cronológica, solo se agrega al final.
  overview.md        Síntesis del proyecto: estado, decisiones vigentes, vacíos de datos.
  fuentes/           Una página resumen por cada archivo de raw/.
  eventos/           Una página por evento (entidad). Frontmatter = datos de la landing.
  conceptos/         Diseño, arquitectura, datos, SEO, accesibilidad, despliegue, organizadores.
src/                 Código de la landing
  components/        Componentes JS puros (devuelven HTML escapado con `html```)
  partials/          Secciones HTML que se ensamblan en index.html en el build
  lib/               Lógica sin DOM: fechas, eventos, SEO, motor de plantillas
  data/eventos.json  DERIVADO de wiki/eventos — no editar a mano
  styles/main.css    Tailwind v4 + tokens del sistema visual
plugins/             Plugin de Vite (includes, tokens {{ }}, prerender, JSON-LD, sitemap)
scripts/             wiki-a-json.mjs (datos), lint-wiki.mjs (salud de la wiki)
public/              Favicon, imagen Open Graph, apple-touch-icon
site.config.js       Dominio, ruta base, textos SEO/OG
.github/workflows/   deploy.yml → GitHub Pages
```

## Convenciones de la wiki

- Idioma: español. Nombres de archivo en `kebab-case` sin tildes; el nombre del archivo es el identificador del enlace.
- Enlaces internos estilo Obsidian: `[[nombre-de-pagina]]`.
- Toda página lleva frontmatter YAML con al menos `tipo` y `actualizado`. Tipos: `fuente`, `evento`, `concepto`, `overview`.
- **Páginas de evento**: una clave por línea y valor en **JSON literal** (`fecha: "2026-12-05"`, `precioCop: null`) para que `scripts/wiki-a-json.mjs` las lea sin dependencias. Campos obligatorios en `wiki/conceptos/modelo-de-datos.md`. `publicar: false` las excluye de la landing sin borrarlas.
- Distinguir siempre **lo que dice la fuente** de **lo que se infirió**. Lo no confirmado se marca "pendiente" o "verificar"; nunca se inventan precios, enlaces ni cupos.
- Contradicciones entre fuentes: no se sobrescriben en silencio; se anotan en la página afectada y en `overview.md` → "Vacíos y contradicciones".

## Formato de `wiki/log.md`

Cada entrada empieza con `## [AAAA-MM-DD] operación | título` (operación: `ingest`, `query`, `lint`, `decision`, `build`). Así `grep "^## \[" wiki/log.md | tail -5` muestra lo último.

## Flujos

### Ingest (nueva fuente)
1. JC deja el archivo en `raw/fuentes/` (no se edita después).
2. Leerlo y comentar con JC los puntos clave antes de escribir.
3. Crear `wiki/fuentes/<nombre>.md` con el resumen y lo que aporta.
4. Crear o actualizar las páginas afectadas (`wiki/eventos/`, `wiki/conceptos/`). Una fuente puede tocar 10–15 páginas.
5. Si cambiaron eventos: `npm run datos` para regenerar `src/data/eventos.json`.
6. Actualizar `wiki/index.md`, `wiki/overview.md` y agregar la entrada en `wiki/log.md`.
7. `npm run lint:wiki` y `npm run build` deben pasar.

### Query (pregunta)
1. Leer `wiki/index.md`, luego las páginas relevantes; responder citando `[[páginas]]`.
2. Si la respuesta tiene valor duradero (comparación, análisis, decisión), guardarla como página nueva en `wiki/conceptos/`, enlazarla desde `index.md` y registrar `query` en el log.

### Lint (salud)
1. `npm run lint:wiki` (enlaces rotos, huérfanas, páginas fuera del índice).
2. Revisión del agente: contradicciones, datos vencidos (eventos ya pasados → ¿`publicar: false`?), conceptos mencionados sin página, vacíos que se podrían llenar buscando la fuente oficial.
3. Registrar `lint` en el log con lo encontrado.

### Cambios de código
- Componentes nuevos en `src/components/` (función pura → `html```), sección nueva en `src/partials/` + `<!-- @include -->` en `index.html`.
- Todo texto que venga de datos se interpola con `html```, que escapa por defecto. `raw()` solo para SVG propio.
- Accesibilidad mínima: landmarks, un `h1`, jerarquía de títulos, `aria-pressed` en toggles, objetivos ≥44 px, contraste ≥4.5:1, `prefers-reduced-motion`.
- Documentar decisiones de arquitectura en `wiki/conceptos/` y en el log (`decision`).

## Comandos

```bash
npm install          # una vez
npm run dev          # servidor local con recarga (http://localhost:5173/rodada/)
npm run datos        # wiki/eventos → src/data/eventos.json
npm run lint:wiki    # salud de la wiki
npm run build        # verifica datos y compila a dist/
npm run preview      # sirve dist/ localmente
```

Publicar: `git push` a `main` → GitHub Actions compila y despliega en https://josecaicedodev.github.io/rodada/
