---
tipo: "overview"
actualizado: "2026-11-27"
---

# Rodada · visión general

## Qué es
Un **centralizador** de carreras de MTB, gravel y travesías en Colombia: reúne en un solo calendario eventos que hoy están dispersos en plataformas de inscripción (p. ej. Travesía Deportiva, Konvoka) y redes de los organizadores, y enlaza siempre a la fuente oficial. Público: ciclistas de montaña y de ruta destapada.

## Estado (2026-11-27)
- **Publicación automática**: el agente de datos escribe `data/eventos.json` y GitHub Actions valida y publica sin intervención ([[pipeline-de-datos]]).
- Landing «Altimetría» implementada (ver [[prototipos-landing]], [[sistema-visual-altimetria]]).
- Stack y estructura en [[arquitectura-frontend]]; SEO en [[seo-y-open-graph]]; accesibilidad en [[accesibilidad]].
- 7 eventos iniciales, temporada 5 dic 2026 – 24 ene 2027, en 4 departamentos (Cundinamarca 4, Santander 1, Boyacá 1, Caldas 1).
- Despliegue preparado en GitHub Pages ([[despliegue-github-pages]]).

## Decisiones vigentes
1. `data/eventos.json` es la fuente de verdad de los datos; lo escribe el agente y lo valida el workflow ([[modelo-de-datos]]). La wiki guarda conocimiento, no la tabla.
4. Todo el sitio (perfil de temporada, etiqueta de temporada, cifras) se genera desde los datos; los eventos pasados o cancelados se ocultan solos.
2. El HTML se prerenderiza en el build; JavaScript solo agrega interacción.
3. No se publican datos no confirmados: precio desconocido → «Valor no publicado»; enlace desconocido → solo el nombre de la fuente.

## Vacíos y contradicciones
| Tema | Detalle | Acción sugerida |
|---|---|---|
| Evento incompleto (datos iniciales) | Fila 8 de [[tabla-eventos-2026-11-27]]: «Pedaleando por un…», Mosquera, organiza Alexandra Pulido, $190.000 COP, fuente Konvoka, fecha 2027-?? cortada | Pedir a JC la fila completa o el enlace de Konvoka |
| Enlaces de fuente | Ningún evento tiene `fuenteUrl` | Conseguir la URL de cada evento en Travesía Deportiva / Parceros |
| Ubicación | «Guavio» es provincia, no municipio (Gravel en el Guavio 2026) | Confirmar municipio de salida |
| Nombre vs. usuario | «Equipo Bendito Bicioo» vs `@equipo_bendito_bicio` (Carrera Bendita Navidad 2026) | Verificar en Instagram |
| Disciplina | La fuente no clasifica MTB / gravel / ruta; solo algunos nombres lo indican | Agregar campo `disciplina` cuando haya fuente |
| Precios | 6 de 7 eventos sin valor publicado | Revisar fuentes cerca de la fecha |

## Preguntas abiertas
- ¿Formulario propio para organizadores o seguir con issues de GitHub (enlace actual del botón «Publicar mi evento»)?
- ¿Dominio propio a futuro? (cambiaría `site.config.js`).
- ¿Archivar automáticamente los eventos pasados?
