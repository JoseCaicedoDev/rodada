---
tipo: "overview"
actualizado: "2026-11-27"
---

# Rodada · visión general

## Qué es
Un **centralizador** de carreras de MTB, gravel y travesías en Colombia: reúne en un solo calendario eventos que hoy están dispersos en plataformas de inscripción (p. ej. Travesía Deportiva, Konvoka) y redes de los organizadores, y enlaza siempre a la fuente oficial. Público: ciclistas de montaña y de ruta destapada.

## Estado (2026-11-27)
- **Publicación automática**: el publicador sincroniza `data/eventos.json` desde el inventario verificado de la agencia Biker (`scripts/sincronizar-biker.mjs` + `data/biker-overrides.json`) y GitHub Actions valida y publica sin intervención ([[pipeline-de-datos]]).
- Landing «Altimetría» implementada (ver [[prototipos-landing]], [[sistema-visual-altimetria]]).
- Stack y estructura en [[arquitectura-frontend]]; SEO en [[seo-y-open-graph]]; accesibilidad en [[accesibilidad]].
- **35 eventos publicados** (de 36 en el inventario Biker), temporada 29 nov 2026 – 11 ago 2027, en **11 departamentos** (Antioquia, Bogotá D.C., Boyacá, Caldas, Cundinamarca, Huila, La Guajira, Meta, Risaralda, Santander y Valle del Cauca). Todos cuentan con `fuenteUrl` verificable; 25 muestran tarifa registrada (2 gratis explícitos, 3 en USD, 20 en COP) y 10 figuran como «Valor no publicado».
- Despliegue activo en GitHub Pages ([[despliegue-github-pages]]).

## Decisiones vigentes
1. `data/eventos.json` es la fuente de verdad de los datos; tiene un único escritor (Publicador Web Biker mediante `scripts/sincronizar-biker.mjs`) y lo valida el workflow ([[modelo-de-datos]]). La wiki guarda conocimiento, no la tabla.
2. El HTML se prerenderiza en el build; JavaScript solo agrega interacción.
3. No se publican datos no confirmados: precio desconocido → «Valor no publicado»; montos en moneda original (USD sin convertir a COP); abonos/reservas separados en `nota`; gratis solo cuando es explícito.
4. Todo el sitio (perfil de temporada, etiqueta de temporada, cifras) se genera desde los datos; los eventos pasados o cancelados se ocultan solos.
5. Registros con departamento genérico «Colombia»: si tienen municipio de salida documentado se mapean a su departamento de salida (`travesia-bogota-covenas-2027` → `Bogotá D.C.`); si la sede sigue «Por anunciar» (`transcordilleras-4-etapas-2027`), se omiten explícitamente hasta confirmar departamento para mantener estricto el enum del esquema.

## Vacíos y contradicciones
| Tema | Detalle | Acción sugerida |
|---|---|---|
| Sede por anunciar (fuera del esquema) | `transcordilleras-4-etapas-2027` figura con departamento «Colombia» y sede «Por anunciar (Cordillera Central)»; omitido explícitamente de `data/eventos.json` | Incluirlo en cuanto Transcordilleras anuncie municipio/departamento de salida |
| Vigencia de tarifas | Lago de Tota (tarifa 2026 para salida dic 2026 / 2027), Colombia Magic MTB (precios en COP con fecha 2026; publicados solo en USD), Tour del Cóndor (fase 1 no legible en segunda consulta) y Transcordilleras 3 Etapas (boletería con fecha ago 2026; publicado como «Valor no publicado») | Reconfirmar con organizadores y actualizar `biker_competencias` y `data/biker-overrides.json` |
| Tarifas pendientes | 10 de los 35 eventos publicados siguen sin valor publicado (muro de inicio de sesión, formularios cerrados o tarifa 2027 no anunciada) | Revisar fuentes cerca de la fecha |
| Ubicación | «Guavio» es provincia, no municipio (Gravel en el Guavio 2026); Travesía Boyacá y sus Campos 2027 tiene municipio «Por anunciar» | Confirmar municipio de salida |
| Historial inicial | Fila 8 de [[tabla-eventos-2026-11-27]] («Pedaleando por un Sueño 2027», Mosquera, $190.000 COP, Konvoka) y el usuario `@equipo_bendito_bicioo` ya quedaron completados y verificados | Resuelto |
| Disciplina | El esquema actual no incluye campo `disciplina` separado (MTB / gravel / travesía) | Evaluar si se agrega a futuro |
| SEO: rastreo | En `josecaicedodev.github.io/rodada/` el `robots.txt` del build no tiene efecto (los buscadores solo leen el de la raíz del dominio); el sitemap no se ha enviado a Search Console y no hay datos de Core Web Vitals de campo | Verificar la propiedad en Search Console, enviar `sitemap.xml`; con dominio propio el `robots.txt` pasa a funcionar ([[seo-y-open-graph]]) |

## Preguntas abiertas
- ¿Formulario propio para organizadores o seguir con issues de GitHub (enlace actual del botón «Publicar mi evento»)?
- ¿Dominio propio a futuro? (cambiaría `site.config.js`).
- ¿Archivar automáticamente los eventos pasados?
