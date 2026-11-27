---
tipo: "concepto"
actualizado: "2026-11-27"
---

# Modelo de datos: evento

Fuente de verdad: frontmatter de `wiki/eventos/<id>.md`. `npm run datos` genera `src/data/eventos.json`; `npm run build` verifica que coincidan.

| Campo | Tipo | Obligatorio | Regla |
|---|---|---|---|
| `tipo` | `"evento"` | sí | Marca la página como evento |
| `id` | string | sí | = nombre del archivo, kebab-case sin tildes, incluye año |
| `fecha` | `"AAAA-MM-DD"` | sí | Día de salida, hora de Colombia |
| `nombre` | string | sí | Tal como lo publica el organizador |
| `municipio` | string | sí | Municipio (si la fuente da región, anotarlo en Notas) |
| `departamento` | string | sí | Departamento de Colombia |
| `organizador` | string | sí | Persona o entidad |
| `instagram` | string \| `""` | sí | Con `@` |
| `valor` | string | sí | Texto a mostrar: «Gratis», «$190.000 COP», «Valor no publicado» |
| `precioCop` | number \| `null` | sí | Número para schema.org; `null` si no se conoce, `0` si es gratis |
| `nota` | string \| `""` | sí | Cupos, extras, condiciones |
| `estado` | string | sí | Estado en la fuente (`verificada`) |
| `fuente` | string | sí | Plataforma o canal: Travesía Deportiva, Parceros, Konvoka… |
| `fuenteUrl` | string \| `null` | sí | Enlace exacto; `null` → la tarjeta muestra el nombre sin enlace |
| `publicar` | boolean | no | `false` lo excluye de la landing |
| `fuentesWiki` | lista | no | Páginas de `wiki/fuentes/` que lo respaldan |
| `actualizado` | `"AAAA-MM-DD"` | sí | Última edición |

Formato: **una clave por línea con valor en JSON literal** (comillas dobles en textos), para leerlo sin dependencias.

## Ejemplo mínimo
```yaml
---
tipo: "evento"
id: "pedaleando-por-un-2027"
fecha: "2027-01-00"
nombre: "Pedaleando por un …"
municipio: "Mosquera"
departamento: "Cundinamarca"
organizador: "Alexandra Pulido"
instagram: ""
valor: "$190.000 COP"
precioCop: 190000
nota: ""
estado: "verificada"
fuente: "Konvoka"
fuenteUrl: null
publicar: false
actualizado: "2026-11-27"
---
```
(Ejemplo con la fila incompleta de [[tabla-eventos-2026-11-27]]; queda `publicar: false` hasta tener fecha y nombre.)

## Pendiente
Campo `disciplina` (MTB / gravel / ruta / travesía) cuando las fuentes lo indiquen. Ver [[overview]].
