/**
 * Plugin de Vite: ensambla index.html en tiempo de compilación.
 *
 *   <!-- @include archivo.html -->  → inserta un parcial de src/partials/
 *   {{ ruta.al.valor }}             → valor (escapado) del contexto: site, stats, temporada, datos, proxima
 *   <!-- @render nombre -->         → HTML generado por un componente (ver RENDERS)
 *
 * Así el HTML que llega al navegador (y a los buscadores) ya trae el contenido,
 * y JavaScript solo lo actualiza cuando el usuario filtra.
 * Además genera robots.txt y sitemap.xml en el build.
 *
 * Documentación: wiki/conceptos/arquitectura-frontend.md
 */
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import site from '../site.config.js';
import { escape } from '../src/lib/html.js';
import { vigentes, resumen, proximo, etiquetaTemporada } from '../src/lib/eventos.js';
import { etiquetaCorta, etiquetaActualizado } from '../src/lib/fechas.js';
import { jsonLd } from '../src/lib/seo.js';
import { EventList } from '../src/components/EventList.js';
import { DepartmentFilters, DateFilters } from '../src/components/FilterGroup.js';
import { SeasonProfile } from '../src/components/SeasonProfile.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PARTIALS = resolve(ROOT, 'src/partials');
const DATA = resolve(ROOT, 'data/eventos.json');
const ESTADO_INICIAL = { departamento: 'Todos', fecha: null };

/** Lee data/eventos.json y devuelve { generado, eventos } con solo los eventos vigentes. */
function leerDatos() {
  const datos = JSON.parse(readFileSync(DATA, 'utf8'));
  return { generado: datos.generado, eventos: vigentes(datos.eventos ?? []) };
}

function incluirParciales(html, profundidad = 0) {
  if (profundidad > 5) throw new Error('@include: demasiados niveles de anidación');
  return html.replace(/<!--\s*@include\s+([\w./-]+)\s*-->/g, (_, archivo) =>
    incluirParciales(readFileSync(resolve(PARTIALS, archivo), 'utf8'), profundidad + 1)
  );
}

function contexto({ generado, eventos }) {
  const prox = proximo(eventos, Date.now());
  return {
    site,
    stats: resumen(eventos),
    temporada: { etiqueta: etiquetaTemporada(eventos) },
    datos: { actualizado: etiquetaActualizado(generado), generado },
    proxima: prox
      ? { nombre: prox.nombre, fecha: prox.fecha, etiqueta: etiquetaCorta(prox.fecha), lugar: `${prox.municipio}, ${prox.departamento}` }
      : { nombre: 'Pronto anunciaremos nuevas fechas', fecha: '', etiqueta: '', lugar: '' }
  };
}

const RENDERS = {
  'eventos': eventos => EventList(eventos),
  'filtros-departamento': eventos => DepartmentFilters(eventos, ESTADO_INICIAL),
  'filtros-fecha': eventos => DateFilters(eventos, ESTADO_INICIAL),
  'perfil': eventos => SeasonProfile(eventos),
  'aviso-vacio': eventos => `<p id="empty"${eventos.length ? ' hidden' : ''} class="rounded-2xl border border-dashed border-line p-12 text-center text-fog">No hay eventos con esa combinación. Prueba otro filtro o vuelve pronto: el calendario se actualiza a diario.</p>`,
  'json-ld': eventos => `<script type="application/ld+json">${jsonLd(eventos, site)}</script>`
};

function sitemap() {
  const hoy = new Date().toISOString().slice(0, 10);
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${site.siteUrl}</loc><lastmod>${hoy}</lastmod><changefreq>weekly</changefreq></url>
</urlset>
`;
}

export default function rodadaHtml() {
  return {
    name: 'rodada-html',

    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const datos = leerDatos();
        const { eventos } = datos;
        const ctx = contexto(datos);
        let salida = incluirParciales(html);

        salida = salida.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (_, ruta) => {
          const valor = ruta.split('.').reduce((obj, k) => (obj == null ? undefined : obj[k]), ctx);
          if (valor === undefined) throw new Error(`Token sin valor en index.html: {{ ${ruta} }}`);
          return escape(valor);
        });

        salida = salida.replace(/<!--\s*@render\s+([\w-]+)\s*-->/g, (_, nombre) => {
          if (!RENDERS[nombre]) throw new Error(`@render desconocido: ${nombre}`);
          return String(RENDERS[nombre](eventos));
        });

        return salida;
      }
    },

    // En desarrollo: recarga completa al tocar parciales o datos.
    handleHotUpdate({ file, server }) {
      const f = file.replace(/\\/g, '/');
      if (f.includes('/src/partials/') || f.endsWith('/data/eventos.json')) {
        server.ws.send({ type: 'full-reload' });
        return [];
      }
    },

    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n\nSitemap: ${site.siteUrl}sitemap.xml\n` });
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap() });
    }
  };
}
