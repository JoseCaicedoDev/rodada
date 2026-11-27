---
tipo: "concepto"
actualizado: "2026-11-27"
---

# Despliegue en GitHub Pages

- Repositorio: https://github.com/JoseCaicedoDev/rodada (rama `main`).
- URL pública: https://josecaicedodev.github.io/rodada/
- Workflow: `.github/workflows/publicar.yml` → `npm ci` → validar datos (con freno de caída masiva) → resumen → `npm run build` → `deploy-pages` → anotar en `wiki/log.md`. Corre en cada push a `main`, a diario a las 00:17 (Colombia), con `repository_dispatch` (`eventos-actualizados`) y manualmente. Detalle en [[pipeline-de-datos]].

## Configuración única
Settings → Pages → Build and deployment → **Source: GitHub Actions**.

## Ruta base
Pages de proyecto sirve en `/rodada/`, por eso `base: '/rodada/'` en `site.config.js` (Vite reescribe CSS, JS e iconos). Si se cambia el nombre del repo o se usa dominio propio, actualizar `base` y `origin` (y agregar `public/CNAME` para dominio propio).

## Flujo de trabajo
- **Datos**: no requieren a nadie; el agente actualiza `data/eventos.json` y el sitio se publica solo.
- **Código**: editar → `npm run build` local → `git pull && git add . && git commit -m "…" && git push` (el `pull` trae los commits de bitácora del bot).

Relacionado: [[arquitectura-frontend]], [[seo-y-open-graph]].
