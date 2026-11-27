---
tipo: "concepto"
actualizado: "2026-11-27"
---

# Pipeline de datos (automático)

Decisión de JC (2026-11-27): **todo automatizado, sin aprobación humana**. Un agente externo hace el scraping y la verificación; el repositorio solo valida y publica. GitHub Pages no tiene backend: **el JSON del repositorio es la base de datos y GitHub Actions hace de backend**.

## Flujo

```
Agente externo (scraping + verificación)
   │  escribe data/eventos.json  (API de GitHub o git push)
   ▼
push a main ──► publicar.yml
                 1. lee la versión anterior del JSON
                 2. valida (esquema + reglas + freno de caída masiva)
                 3. resumen de cambios en la ejecución
                 4. compila (prerender) → GitHub Pages
                 5. anota la actualización en wiki/log.md
cron diario 00:17 (Colombia) ──► mismo flujo sin datos nuevos:
                 retira eventos pasados y recalcula "próxima salida"
```

Si la validación falla, **no se publica** y el sitio conserva la última versión buena. GitHub envía un correo del fallo al dueño de la cuenta que hizo el push (o al último que editó el cron).

## Contrato con el agente
- Archivo: `data/eventos.json` → `{ "generado": "<ISO con zona>", "eventos": [ … ] }`.
- Esquema: `data/eventos.schema.json` (campos en [[modelo-de-datos]]).
- El agente entrega **el archivo completo** (no incrementos) en cada corrida.
- `id` estable entre corridas para el mismo evento (si cambia, el sitio lo ve como evento nuevo + evento retirado).
- Eventos pasados: el agente puede dejarlos o quitarlos; el sitio igual solo muestra `fecha >= hoy`. Dejarlos conserva el historial.
- Cancelaciones: `estado: "cancelada"` (no se muestra); aplazamientos: `"aplazada"` (se muestra con aviso).
- Opcional: `repository_dispatch` con `event_type: "eventos-actualizados"` para forzar una republicación.

### Cómo escribe el agente (recomendado: API de contenidos)
Un *token* de grano fino (fine-grained PAT) limitado al repositorio `JoseCaicedoDev/rodada` con permiso **Contents: Read and write**. El agente hace:

1. `GET /repos/JoseCaicedoDev/rodada/contents/data/eventos.json` → obtiene `sha`.
2. `PUT` al mismo endpoint con `message`, `content` (JSON en base64) y `sha`.

Ese commit dispara `publicar.yml`. Con la API no hay conflictos con el commit de bitácora que hace el workflow (a diferencia de `git push`, que exigiría `git pull` antes).

## Controles automáticos (`scripts/validar-datos.mjs`)
| Control | Efecto |
|---|---|
| JSON Schema: tipos, campos obligatorios, departamento válido, `https` en `fuenteUrl`, Instagram con `@` | error → no publica |
| Fechas reales (no 30 de febrero), `generado` no en el futuro | error |
| `id` únicos y sin duplicados por nombre + fecha + municipio | error |
| Eventos futuros caen > 50 % frente a la versión anterior (con ≥ 4 antes) | error, salvo `[forzar-datos]` en el mensaje del commit |
| Evento sin `fuenteUrl` | aviso |
| `generado` con más de 7 días | aviso («¿el agente está corriendo?») |

## Relación con la wiki (LLM Wiki)
- `data/eventos.json` es **dato**, no conocimiento: no se duplica en páginas de la wiki.
- Cada cambio de datos queda en [[log]] (lo escribe el workflow).
- La wiki guarda lo que no es tabla: fuentes y su fiabilidad ([[organizadores-y-fuentes]]), contradicciones y vacíos ([[overview]]), decisiones.
- Si el agente es un LLM, puede además ingerir sus capturas en `raw/` y actualizar la wiki según `CLAUDE.md`.

Relacionado: [[despliegue-github-pages]], [[arquitectura-frontend]].
