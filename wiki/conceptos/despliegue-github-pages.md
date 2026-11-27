---
tipo: "concepto"
actualizado: "2026-11-27"
---

# Despliegue en GitHub Pages

- Repositorio: https://github.com/JoseCaicedoDev/rodada (rama `main`).
- URL pública: https://josecaicedodev.github.io/rodada/
- Workflow: `.github/workflows/deploy.yml` → `npm ci` → `npm run build` (incluye verificación wiki ↔ JSON) → `upload-pages-artifact` (`dist/`) → `deploy-pages`. Corre en cada push a `main` y manualmente (`workflow_dispatch`).

## Configuración única
Settings → Pages → Build and deployment → **Source: GitHub Actions**.

## Ruta base
Pages de proyecto sirve en `/rodada/`, por eso `base: '/rodada/'` en `site.config.js` (Vite reescribe CSS, JS e iconos). Si se cambia el nombre del repo o se usa dominio propio, actualizar `base` y `origin` (y agregar `public/CNAME` para dominio propio).

## Flujo de trabajo
1. Editar (código o `wiki/eventos`) → `npm run datos` si cambió un evento.
2. `npm run build` local para confirmar.
3. `git add . && git commit -m "…" && git push` → el sitio se actualiza en 1–2 minutos (pestaña Actions).

Relacionado: [[arquitectura-frontend]], [[seo-y-open-graph]].
