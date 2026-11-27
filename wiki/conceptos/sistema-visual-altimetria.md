---
tipo: "concepto"
actualizado: 2026-11-27
---

# Sistema visual «Altimetría»

Elegido en [[prototipos-landing]]. Tokens definidos en `src/styles/main.css` (`@theme` de Tailwind v4).

## Concepto
Lenguaje de ciclismo de montaña: curvas de nivel, perfil de altimetría, datos tipo ciclocomputador (monoespaciada). Modo oscuro con un solo acento eléctrico para que fechas y acciones salten a la vista.

## Color
| Token | Hex | Uso |
|---|---|---|
| `ink` | #0E0F0C | Fondo |
| `panel` / `panel2` | #14160F / #16180F | Tarjetas |
| `ridge` | #1C1F14 | Relleno del perfil |
| `line` / `line2` | #3A3C34 / #2A2C24 | Bordes y divisores |
| `bone` | #F2F2EC | Texto principal |
| `fog` | #B9BBB0 | Texto secundario |
| `mute` | #9A9C92 | Texto terciario |
| `lime` / `lime-soft` | #C8FF3A / #E6FFA6 | Acento, foco, CTA |

Contraste sobre `ink` (aprox.): bone 17:1, fog 10:1, mute 6.6:1, lime 16:1. Sobre `lime`, el texto va en `ink`. Ver [[accesibilidad]].

## Tipografía
- **Space Grotesk** (variable 300–700): titulares y cuerpo.
- **JetBrains Mono** (500/700): fechas, etiquetas, datos.
- Ambas **autoalojadas** (paquetes `@fontsource`, solo subconjuntos latin) desde 2026-11-27; ya no se cargan de Google Fonts. Motivo de rendimiento en [[seo-y-open-graph]].

## Piezas
- Hero con titular grande y tarjeta «Próxima salida» con cuenta regresiva.
- Perfil de temporada: SVG con cimas en las fechas con eventos.
- Resumen en 4 cifras (`dl`).
- Chips de filtro (pastilla para departamento, rectangulares monoespaciados para fecha).
- Evento en fila de calendario (lista, no cuadrícula): fecha grande (día, número, mes y año) | nombre + lugar + organizador | valor + nota (recortada a 2 líneas en escritorio, completa en móvil) | sello «Verificado» + enlace a la fuente con nombre corto (sin el paréntesis). En móvil la fecha queda a la izquierda y el resto se apila.
- Bloque lima de llamado a organizadores.
