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
Páginas creadas: 7 eventos en `wiki/eventos/`, [[organizadores-y-fuentes]], [[modelo-de-datos]].
Vacíos: fila 8 («Pedaleando por un…», Mosquera, $190.000 COP, Konvoka) cortada; URL de las fuentes no visibles. Registrado en [[overview]].

## [2026-11-27] ingest | Metodología LLM Wiki (Karpathy)
Fuente: `raw/fuentes/2026-11-27-llm-wiki-karpathy.md` → [[llm-wiki-karpathy]]. Se crean `CLAUDE.md` (esquema), `AGENTS.md`, `wiki/index.md`, este log y los scripts `wiki-a-json.mjs` y `lint-wiki.mjs`.

## [2026-11-27] decision | Arquitectura: Vite + Tailwind v4 + componentes con prerender
Requisitos de JC: HTML semántico, accesibilidad, SEO, Open Graph, componentes, HTML y JS separados. Ver [[arquitectura-frontend]], [[seo-y-open-graph]], [[accesibilidad]].

## [2026-11-27] decision | Despliegue en GitHub Pages
Repositorio `JoseCaicedoDev/rodada`, workflow `.github/workflows/deploy.yml`. Ver [[despliegue-github-pages]].

## [2026-11-27] build | Primera compilación
`npm run build` OK: index.html prerenderizado (7 tarjetas, 10 filtros, JSON-LD con 8 nodos), robots.txt y sitemap.xml generados.
