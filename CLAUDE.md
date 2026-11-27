# CLAUDE.md — esquema del proyecto Rodada

Este archivo le dice al agente (Claude Code, Codex vía `AGENTS.md`, etc.) cómo está organizado el proyecto y qué flujos seguir. Se co-evoluciona con JC: si una convención cambia, se actualiza aquí y se anota en `wiki/log.md`.

Rodada es un **centralizador de carreras MTB, gravel y travesías en Colombia**. El repositorio tiene tres partes:

1. **Datos** (automáticos): `data/eventos.json`, escrito por un agente externo de scraping y verificación, validado contra `data/eventos.schema.json`. Es la **fuente de verdad de los eventos**. Nadie lo aprueba a mano: si pasa la validación, se publica.
2. **Conocimiento** (patrón *LLM Wiki*, ver `raw/fuentes/2026-11-27-llm-wiki-karpathy.md`): `raw/` → `wiki/`. Guarda fuentes, decisiones, contradicciones y la bitácora; **no duplica la tabla de eventos**.
3. **Producto** (landing estática): `src/` + `index.html`, compilada con Vite y publicada en GitHub Pages por `.github/workflows/publicar.yml`.

## Estructura

```
raw/                 Fuentes inmutables (capturas, tablas, documentos). El agente NUNCA las modifica.
  fuentes/           Nombre: AAAA-MM-DD-descripcion.ext
wiki/                Capa que mantiene el agente. JC la lee (Obsidian recomendado); el agente la escribe.
  index.md           Catálogo de TODAS las páginas por categoría, con resumen de una línea.
  log.md             Bitácora cronológica, solo se agrega al final.
  overview.md        Síntesis del proyecto: estado, decisiones vigentes, vacíos de datos.
  fuentes/           Una página resumen por cada archivo de raw/.
  conceptos/         Pipeline de datos, modelo de datos, diseño, arquitectura, SEO, accesibilidad, despliegue, organizadores.
data/
  eventos.json       DATOS: los escribe el agente (archivo completo en cada corrida)
  eventos.schema.json  Contrato del agente (JSON Schema 2020-12)
src/                 Código de la landing
  components/        Componentes JS puros (devuelven HTML escapado con `html```)
  partials/          Secciones HTML que se ensamblan en index.html en el build
  lib/               Lógica sin DOM: fechas, eventos, SEO, motor de plantillas
  styles/main.css    Tailwind v4 + tokens del sistema visual
plugins/             Plugin de Vite (includes, tokens {{ }}, prerender, JSON-LD, sitemap)
scripts/             validar-datos.mjs, resumen-cambios.mjs, lint-wiki.mjs
public/              Favicon, imagen Open Graph, apple-touch-icon
site.config.js       Dominio, ruta base, textos SEO/OG
.github/workflows/   publicar.yml → validar, compilar, GitHub Pages, bitácora (push, cron diario, dispatch)
```

## Convenciones de la wiki

- Idioma: español. Nombres de archivo en `kebab-case` sin tildes; el nombre del archivo es el identificador del enlace.
- Enlaces internos estilo Obsidian: `[[nombre-de-pagina]]`.
- Toda página lleva frontmatter YAML con al menos `tipo` y `actualizado`. Tipos: `fuente`, `evento`, `concepto`, `overview`.
- **No crear páginas por evento**: los eventos son datos (`data/eventos.json`). Un evento solo merece página si hay conocimiento que no cabe en el JSON (p. ej. una contradicción entre fuentes, un historial de cambios de fecha).
- Distinguir siempre **lo que dice la fuente** de **lo que se infirió**. Lo no confirmado se marca "pendiente" o "verificar"; nunca se inventan precios, enlaces ni cupos.
- Contradicciones entre fuentes: no se sobrescriben en silencio; se anotan en la página afectada y en `overview.md` → "Vacíos y contradicciones".

## Formato de `wiki/log.md`

Cada entrada empieza con `## [AAAA-MM-DD] operación | título` (operación: `ingest`, `query`, `lint`, `decision`, `build`). Así `grep "^## \[" wiki/log.md | tail -5` muestra lo último. El workflow agrega solo una entrada `ingest | Datos de eventos (automático)` en cada cambio de `data/eventos.json`.

## Flujos

### Ingest (nueva fuente)
1. JC deja el archivo en `raw/fuentes/` (no se edita después).
2. Leerlo y comentar con JC los puntos clave antes de escribir.
3. Crear `wiki/fuentes/<nombre>.md` con el resumen y lo que aporta.
4. Crear o actualizar las páginas afectadas (`wiki/conceptos/`, `overview.md`). Una fuente puede tocar 10–15 páginas.
5. Si la fuente trae eventos: escribirlos en `data/eventos.json` cumpliendo el esquema y `npm run validar`.
6. Actualizar `wiki/index.md`, `wiki/overview.md` y agregar la entrada en `wiki/log.md`.
7. `npm run lint:wiki` y `npm run build` deben pasar.

### Query (pregunta)
1. Leer `wiki/index.md`, luego las páginas relevantes; responder citando `[[páginas]]`.
2. Si la respuesta tiene valor duradero (comparación, análisis, decisión), guardarla como página nueva en `wiki/conceptos/`, enlazarla desde `index.md` y registrar `query` en el log.

### Lint (salud)
1. `npm run lint:wiki` (enlaces rotos, huérfanas, páginas fuera del índice).
2. `npm run validar` (datos) y revisión del agente: contradicciones, eventos sin `fuenteUrl`, `generado` viejo (¿el agente de datos dejó de correr?), conceptos mencionados sin página, vacíos que se podrían llenar buscando la fuente oficial.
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
npm run validar      # valida data/eventos.json (esquema + reglas)
npm run lint:wiki    # salud de la wiki
npm run build        # valida datos y compila a dist/
npm run preview      # sirve dist/ localmente
```

Publicar: automático. Cualquier push a `main` (incluido el del agente de datos) y el cron diario validan, compilan y despliegan en https://josecaicedodev.github.io/rodada/. Antes de hacer push de código: `git pull` (el bot hace commits de bitácora).

## Agente de datos (contrato resumido)
- Escribe `data/eventos.json` **completo** con la API de contenidos de GitHub (`GET` para el `sha`, `PUT` con el JSON en base64), usando un token de grano fino solo con *Contents: read/write* sobre este repo.
- Cumple `data/eventos.schema.json`; mantiene `id` estables; marca `cancelada` / `aplazada` en vez de borrar.
- Si una caída de más del 50 % de eventos futuros es legítima, incluye `[forzar-datos]` en el mensaje del commit.
- Detalle: `wiki/conceptos/pipeline-de-datos.md`.
