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
  'json-ld': (eventos, { generado }) => `<script type="application/ld+json">${jsonLd(eventos, site, generado)}</script>`
};

/**
 * lastmod = cuándo cambiaron los datos (`generado`), no la fecha del build: el cron
 * recompila a diario y un lastmod que siempre dice "hoy" hace que Google lo ignore.
 * Sin changefreq/priority: Google no los usa.
 */
function sitemap(generado) {
  const lastmod = generado ? new Date(generado).toISOString() : new Date().toISOString();
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${site.siteUrl}</loc><lastmod>${lastmod}</lastmod></url>
</urlset>
`;
}

/** Fuente principal que se precarga (subconjunto latin de Space Grotesk, autoalojada). */
const FUENTE_PRECARGA = /space-grotesk-latin-wght-normal-[\w-]+\.woff2$/;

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
          return String(RENDERS[nombre](eventos, datos));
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
      // Ojo: en un sitio de proyecto (usuario.github.io/rodada/) los buscadores solo leen
      // /robots.txt en la raíz del dominio, así que este archivo no tiene efecto hasta que
      // haya dominio propio. El sitemap se envía a mano en Search Console.
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n\nSitemap: ${site.siteUrl}sitemap.xml\n` });
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap(leerDatos().generado) });
    }
  };
}

/**
 * Segundo plugin (order: 'post'): ya con el bundle armado, inserta
 * <link rel="preload"> de la fuente del titular, que es el elemento LCP.
 * Así el navegador la pide en paralelo al CSS en vez de descubrirla después.
 */
export function rodadaPrecargaFuente() {
  return {
    name: 'rodada-precarga-fuente',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, { bundle }) {
        const archivo = Object.keys(bundle ?? {}).find(f => FUENTE_PRECARGA.test(f));
        if (!archivo) throw new Error('rodada-precarga-fuente: no se encontró la fuente a precargar');
        return [{
          tag: 'link',
          attrs: { rel: 'preload', href: site.base + archivo, as: 'font', type: 'font/woff2', crossorigin: '' },
          injectTo: 'head'
        }];
      }
    }
  };
}
