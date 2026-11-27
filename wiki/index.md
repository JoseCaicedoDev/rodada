---
tipo: "indice"
actualizado: "2026-11-27"
---

# Índice de la wiki · Rodada

Catálogo de todas las páginas. El agente lo actualiza en cada ingest. Empieza por [[overview]].

> Los **datos de eventos** no viven en la wiki: están en `data/eventos.json` (los escribe el agente de datos). Ver [[pipeline-de-datos]].

## Síntesis
- [[overview]] — Qué es Rodada, estado, decisiones vigentes, vacíos y contradicciones.
- [[log]] — Bitácora cronológica: ingest (incluye cada actualización automática de datos), consultas, lint, decisiones.

## Fuentes (`wiki/fuentes/`)
| Página | Resumen | Archivo en raw/ |
|---|---|---|
| [[tabla-eventos-2026-11-27]] | Captura con 8 eventos (7 completos) de dic 2026 – ene 2027; datos iniciales | `raw/fuentes/2026-11-27-tabla-eventos.png` |
| [[llm-wiki-karpathy]] | Metodología LLM Wiki: raw / wiki / esquema; ingest, query, lint | `raw/fuentes/2026-11-27-llm-wiki-karpathy.md` |

## Conceptos (`wiki/conceptos/`)
- [[pipeline-de-datos]] — Automatización completa: agente → JSON → validación → GitHub Pages; contrato con el agente.
- [[modelo-de-datos]] — Campos de un evento y qué se publica.
- [[arquitectura-frontend]] — Vite + Tailwind, componentes, parciales, prerender.
- [[sistema-visual-altimetria]] — Colores, tipografía, piezas visuales, contraste.
- [[seo-y-open-graph]] — Metadatos, Open Graph, JSON-LD, sitemap.
- [[accesibilidad]] — Criterios aplicados y cómo verificarlos.
- [[despliegue-github-pages]] — Repositorio, workflow y configuración de Pages.
- [[organizadores-y-fuentes]] — Organizadores conocidos y plataformas fuente.
- [[prototipos-landing]] — Las 5 propuestas exploradas y por qué se eligió «Altimetría».
