---
tipo: "concepto"
actualizado: "2026-11-27"
---

# Pipeline de datos (automático)

Decisión de JC (2026-11-27): **todo automatizado, sin aprobación humana**. La agencia Biker investiga y verifica los eventos en su inventario (`biker_competencias`); el Publicador Web Biker sincroniza `data/eventos.json` como único escritor y GitHub Actions valida y publica. GitHub Pages no tiene backend: **el JSON del repositorio es la base de datos y GitHub Actions hace de backend**.

## Flujo

```
Agencia Biker (biker_competencias + síntesis de tarifas)
   │  exportación JSON vía openbot.query_data (sin leer SQLite directo)
   ▼
scripts/sincronizar-biker.mjs + data/biker-overrides.json
   │  escribe data/eventos.json completo (único escritor)
   ▼
git pull --rebase && git push a main ──► publicar.yml
                 1. lee la versión anterior del JSON
                 2. valida (esquema + reglas + freno de caída masiva)
                 3. resumen de cambios en la ejecución
                 4. compila (prerender) → GitHub Pages
                 5. anota la actualización en wiki/log.md
cron diario 00:17 (Colombia) ──► mismo flujo sin datos nuevos:
                 retira eventos pasados y recalcula "próxima salida"
```

Si la validación falla, **no se publica** y el sitio conserva la última versión buena. GitHub envía un correo del fallo al dueño de la cuenta que hizo el push (o al último que editó el cron).

## Sincronización reproducible (sin credenciales nuevas ni acceso directo a SQLite)
El script `scripts/sincronizar-biker.mjs` (`npm run sincronizar -- --entrada <ruta.json|->`) recibe por archivo o `stdin` el JSON devuelto por `openbot.query_data` sobre `biker_competencias`, aplica los matices editoriales versionados en `data/biker-overrides.json` y escribe `data/eventos.json` completo:

- Conserva los `id` existentes (`clave_unica`).
- Valida `departamento` contra el enum de `data/eventos.schema.json` (32 departamentos + `Bogotá D.C.`). Resuelve salidas documentadas (p. ej. `travesia-bogota-covenas-2027` → `Bogotá D.C.`) y reporta explícitamente cualquier evento omitido por falta de departamento confirmado (p. ej. `transcordilleras-4-etapas-2027`).
- Mantiene moneda original (USD con `precioCop: null`), separa abonos/reservas en `nota` (orden de la nota: recorrido · modalidad · oferta y tarifas · avisos; ver [[modelo-de-datos]]) y marca `Gratis` (`precioCop: 0`) solo cuando es explícito.
- Deriva `fuente` y `fuenteUrl` exactos y normaliza `instagram` a `@usuario`.
- No requiere tokens adicionales ni leer archivos internos de SQLite; se valida localmente con `npm run validar`, `npm run lint:wiki` y `npm run build` antes de hacer `git push` a `origin/main`.

## Contrato con el agente
- Archivo: `data/eventos.json` → `{ "generado": "<ISO con zona>", "eventos": [ … ] }`.
- Esquema: `data/eventos.schema.json` (campos en [[modelo-de-datos]]).
- El publicador entrega **el archivo completo** (no incrementos) en cada corrida.
- `id` estable entre corridas para el mismo evento (si cambia, el sitio lo ve como evento nuevo + evento retirado).
- Eventos pasados: el publicador puede dejarlos o quitarlos; el sitio igual solo muestra `fecha >= hoy`. Dejarlos conserva el historial.
- Cancelaciones: `estado: "cancelada"` (no se muestra); aplazamientos: `"aplazada"` (se muestra con aviso).
- Opcional: `repository_dispatch` con `event_type: "eventos-actualizados"` o API de contenidos de GitHub si se ejecuta desde un entorno remoto sin clone local.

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
