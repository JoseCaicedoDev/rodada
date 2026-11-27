---
tipo: "concepto"
actualizado: "2026-11-27"
---

# Accesibilidad

Objetivo: WCAG 2.2 nivel AA.

## Aplicado
- **Semántica**: `header`, `nav` con `ul`, `main`, `section` con `aria-labelledby`, `aside` (próxima salida), `figure` + `figcaption` (perfil), `dl` (cifras), `form` + `fieldset` + `legend` (filtros), `ol` de `article` (eventos), `time datetime`, `footer`.
- Un solo `h1`; jerarquía h2 → h3 sin saltos (los h2 visualmente ocultos usan `sr-only`).
- **Enlace «Saltar al calendario»** visible al recibir foco.
- **Filtros**: `button` reales con `aria-pressed`; tras re-renderizar, el foco vuelve al chip pulsado; el conteo usa `role="status"` + `aria-live="polite"`.
- **Foco visible** global (contorno lima, `:focus-visible`).
- **Objetivos táctiles** ≥ 44 px (`min-h-11`).
- **Contraste**: todos los textos ≥ 4.5:1 ([[sistema-visual-altimetria]]).
- SVG decorativos con `aria-hidden`; el perfil tiene `role="img"` + `<desc>` con las fechas.
- Enlaces externos anuncian «abre en una pestaña nueva».
- `prefers-reduced-motion`: sin desplazamiento suave ni transiciones.
- Funciona sin JavaScript (contenido prerenderizado; solo los filtros requieren JS).

## Cómo verificar
- Navegar solo con teclado (Tab / Shift+Tab / Enter / Espacio).
- Lighthouse → Accesibilidad; axe DevTools.
- Lector de pantalla (NVDA en Windows) sobre filtros y conteo.

Relacionado: [[arquitectura-frontend]].
