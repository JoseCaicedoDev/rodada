---
tipo: "fuente"
archivo: "raw/fuentes/2026-11-27-llm-wiki-karpathy.md"
autor: "Andrej Karpathy"
recibido: "2026-11-27"
actualizado: "2026-11-27"
---

# LLM Wiki (Karpathy)

Documento de ideas que describe un patrón para bases de conocimiento mantenidas por un LLM. Es la metodología de documentación de este proyecto.

## Ideas clave
- En vez de recuperar fragmentos en cada pregunta (RAG), el LLM **construye y mantiene una wiki persistente** que se enriquece con cada fuente y cada pregunta.
- **Tres capas**: fuentes crudas inmutables, la wiki (la escribe el LLM) y el **esquema** (`CLAUDE.md` / `AGENTS.md`) con convenciones y flujos.
- **Operaciones**: *ingest* (leer fuente → resumir → actualizar 10–15 páginas → índice → log), *query* (responder desde la wiki y guardar las buenas respuestas como páginas), *lint* (contradicciones, datos vencidos, huérfanas, vacíos).
- `index.md` orientado a contenido; `log.md` cronológico con prefijo `## [fecha] operación | título`.
- Herramientas opcionales: Obsidian (grafo, Dataview con frontmatter), búsqueda local, scripts pequeños.

## Cómo se aplicó en Rodada
- `raw/fuentes/` = capa cruda; `wiki/` = capa del LLM; `CLAUDE.md` = esquema (con `AGENTS.md` apuntando a él).
- Entidades = eventos; conceptos = diseño, arquitectura, datos, SEO, accesibilidad, despliegue.
- Particularidad del proyecto: el frontmatter de `wiki/eventos/` alimenta la landing (ver [[modelo-de-datos]]), así la wiki y el producto no se desincronizan.
- Scripts propios: `npm run datos` y `npm run lint:wiki` ([[arquitectura-frontend]]).
