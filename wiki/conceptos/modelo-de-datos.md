---
tipo: "concepto"
actualizado: "2026-11-27"
---

# Modelo de datos: evento

**Fuente de verdad: `data/eventos.json`**, escrito por el agente de datos y validado contra `data/eventos.schema.json` ([[pipeline-de-datos]]).

> Historial: hasta el 2026-11-27 los datos vivían en páginas `wiki/eventos/*.md`. Se cambió al decidir la automatización completa: un agente escribe mejor un JSON que 50 páginas de markdown, y así no hay dos fuentes de verdad.

## Archivo
```json
{
  "$schema": "./eventos.schema.json",
  "generado": "2026-11-27T12:00:00-05:00",
  "eventos": [ { … }, { … } ]
}
```

## Campos de un evento
| Campo | Tipo | Oblig. | Regla |
|---|---|---|---|
| `id` | string | sí | kebab-case sin tildes, incluye año, **estable entre corridas** |
| `fecha` | `"AAAA-MM-DD"` | sí | Día de salida (hora de Colombia), fecha real |
| `nombre` | string | sí | Tal como lo publica el organizador |
| `municipio` | string | sí | Municipio de salida |
| `departamento` | enum | sí | Uno de los 32 departamentos o «Bogotá D.C.» |
| `organizador` | string | sí | Persona o entidad |
| `instagram` | string | no | `@usuario` o `""` |
| `valor` | string | no | Texto a mostrar; si falta se deriva de `precioCop` |
| `precioCop` | entero \| `null` | no | `null` desconocido, `0` gratis |
| `nota` | string | no | ≤ 200. Orden fijo, separado por ` · `: recorrido (km, desnivel, días/etapas) · modalidad · qué ofrece y tarifas · avisos (cierres, vigencias por confirmar). Ej.: `130 km (2 días) · MTB · Sin transporte $380.000 / con transporte desde Bogotá $530.000 · Tarifa 2026, vigencia por confirmar.` |
| `estado` | enum | sí | `verificada` · `aplazada` (se muestra con aviso) · `cancelada` (no se muestra) |
| `fuente` | string | sí | Plataforma o canal (Travesía Deportiva, Konvoka, …) |
| `fuenteUrl` | `https://…` \| `null` | no | Enlace exacto; sin él la tarjeta muestra solo el nombre de la fuente |

## Qué publica el sitio
Solo eventos con `fecha >= hoy` (Colombia) y `estado != "cancelada"`. El filtro se aplica en el build y otra vez en el navegador.

## Pendiente
Campo `disciplina` (MTB / gravel / ruta / travesía) cuando el agente pueda clasificar con fuente. Ver [[overview]].

Datos iniciales: [[tabla-eventos-2026-11-27]].
