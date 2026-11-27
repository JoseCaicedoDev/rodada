#!/usr/bin/env node
/**
 * Checklist de SEO técnico sobre el HTML compilado (dist/). Corre solo después
 * de `npm run build` (script "postbuild") y en el workflow, así que un error
 * aquí detiene la publicación igual que un error de datos.
 *
 * Revisa lo que ve Googlebot en el HTML inicial, sin ejecutar JavaScript:
 *   - title / description con largo útil; canonical, og:url y og:image coherentes
 *   - un solo <h1> y jerarquía de títulos sin saltos
 *   - sin hojas de estilo ni scripts síncronos de otros dominios (bloquean el render)
 *   - JSON-LD válido: cada SportsEvent con los campos que pide Google y su ancla en la página
 *   - eventos del JSON-LD = filas prerenderizadas (el contenido no depende de JS)
 *   - sitemap.xml con la URL canónica y robots sin noindex
 *   - imágenes con alt y dimensiones (evita CLS)
 *
 * Documentación: wiki/conceptos/seo-y-open-graph.md
 */
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import site from '../site.config.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = resolve(ROOT, 'dist');
const errores = [];
const avisos = [];
const error = m => errores.push(m);
const aviso = m => avisos.push(m);

const htmlPath = resolve(DIST, 'index.html');
if (!existsSync(htmlPath)) {
  console.error('✗ verificar-seo: no existe dist/index.html. Corre primero `npm run build`.');
  process.exit(1);
}
const html = readFileSync(htmlPath, 'utf8');
const head = html.slice(0, html.indexOf('</head>'));

const decodificar = s => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const meta = (attr, nombre) => {
  const m = head.match(new RegExp(`<meta[^>]+${attr}="${nombre}"[^>]*content="([^"]*)"`, 'i'))
    ?? head.match(new RegExp(`<meta[^>]+content="([^"]*)"[^>]*${attr}="${nombre}"`, 'i'));
  return m ? decodificar(m[1]) : null;
};
const enlace = rel => head.match(new RegExp(`<link[^>]+rel="${rel}"[^>]*href="([^"]+)"`, 'i'))?.[1] ?? null;
const largo = (nombre, valor, min, max) => {
  if (!valor) return error(`falta ${nombre}`);
  if (valor.length < min || valor.length > max) aviso(`${nombre} tiene ${valor.length} caracteres (recomendado ${min}–${max}): «${valor}»`);
};

// 1. Metadatos básicos
const title = decodificar(head.match(/<title>([^<]*)<\/title>/i)?.[1] ?? '');
largo('<title>', title, 15, 60);
largo('meta description', meta('name', 'description'), 70, 160);
if (!/<html[^>]+lang="es/i.test(html)) error('<html> sin lang="es-…"');
if (/noindex/i.test(meta('name', 'robots') ?? '')) error('meta robots contiene noindex');

const canonical = enlace('canonical');
if (!canonical) error('falta <link rel="canonical">');
else {
  if (!canonical.startsWith('https://')) error(`canonical no es absoluta https: ${canonical}`);
  if (canonical !== site.siteUrl) error(`canonical (${canonical}) ≠ site.siteUrl (${site.siteUrl})`);
  if (meta('property', 'og:url') !== canonical) error('og:url no coincide con canonical');
}
for (const p of ['og:title', 'og:description', 'og:image', 'og:image:alt']) if (!meta('property', p)) error(`falta ${p}`);
const ogImage = meta('property', 'og:image');
if (ogImage) {
  if (!ogImage.startsWith(site.siteUrl)) error(`og:image no es absoluta del sitio: ${ogImage}`);
  else if (!existsSync(resolve(DIST, ogImage.slice(site.siteUrl.length)))) error(`og:image apunta a un archivo que no está en dist/: ${ogImage}`);
}

// 2. Títulos
const titulos = [...html.matchAll(/<h([1-6])[\s>]/gi)].map(m => Number(m[1]));
const h1 = titulos.filter(n => n === 1).length;
if (h1 !== 1) error(`hay ${h1} <h1> (debe haber exactamente uno)`);
for (let i = 1; i < titulos.length; i++) {
  if (titulos[i] > titulos[i - 1] + 1) { error(`salto de jerarquía: h${titulos[i - 1]} → h${titulos[i]}`); break; }
}

// 3. Recursos que bloquean el render desde otros dominios
const externo = url => /^https?:\/\//i.test(url) && !url.startsWith(site.origin);
for (const m of head.matchAll(/<link[^>]+rel="stylesheet"[^>]*href="([^"]+)"/gi)) {
  if (externo(m[1])) error(`hoja de estilo de terceros bloquea el render: ${m[1]}`);
}
for (const m of head.matchAll(/<script(?![^>]*\b(?:type="module"|async|defer|type="application\/ld\+json"))[^>]*src="([^"]+)"/gi)) {
  error(`script síncrono en <head>: ${m[1]}`);
}
if (!/<link[^>]+rel="preload"[^>]+as="font"/i.test(head)) aviso('no hay precarga de la fuente principal (LCP del titular)');

// 4. Datos estructurados
const bloques = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
if (!bloques.length) error('no hay JSON-LD');
const nodos = [];
for (const [, json] of bloques) {
  try {
    const d = JSON.parse(json);
    nodos.push(...(d['@graph'] ?? [d]));
  } catch (e) {
    error(`JSON-LD inválido: ${e.message}`);
  }
}
const eventos = nodos.filter(n => n['@type'] === 'SportsEvent');
for (const t of ['Organization', 'WebSite', 'WebPage']) if (!nodos.some(n => n['@type'] === t)) error(`JSON-LD sin nodo ${t}`);
for (const e of eventos) {
  const id = e['@id']?.split('#')[1];
  const faltan = ['name', 'startDate', 'location', 'eventStatus', 'description', 'image', 'organizer'].filter(k => !e[k]);
  if (!e.location?.address?.addressLocality) faltan.push('location.address');
  if (faltan.length) error(`SportsEvent ${id}: faltan ${faltan.join(', ')}`);
  if (!/^\d{4}-\d{2}-\d{2}/.test(e.startDate ?? '')) error(`SportsEvent ${id}: startDate inválido (${e.startDate})`);
  if (id && !html.includes(`id="${id}"`)) error(`SportsEvent ${id}: no hay elemento con ese id en la página (@id roto)`);
  if (e.offers?.availability) aviso(`SportsEvent ${id}: offers.availability no viene de la fuente; revisar`);
}

// 5. Contenido prerenderizado (no depende de JavaScript)
const filas = (html.match(/<li id="[a-z0-9-]+">/g) ?? []).length;
if (filas !== eventos.length) error(`el HTML trae ${filas} filas de evento pero el JSON-LD ${eventos.length}`);

// 6. Imágenes
for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
  if (!/\balt=/.test(m[0])) error(`<img> sin alt: ${m[0].slice(0, 80)}`);
  if (!/\bwidth=/.test(m[0]) || !/\bheight=/.test(m[0])) aviso(`<img> sin width/height (CLS): ${m[0].slice(0, 80)}`);
}

// 7. Rastreo
const sitemapPath = resolve(DIST, 'sitemap.xml');
if (!existsSync(sitemapPath)) error('falta dist/sitemap.xml');
else {
  const xml = readFileSync(sitemapPath, 'utf8');
  if (!xml.includes(`<loc>${site.siteUrl}</loc>`)) error('sitemap.xml no contiene la URL canónica');
  if (!/<lastmod>[^<]+<\/lastmod>/.test(xml)) aviso('sitemap.xml sin lastmod');
}
const robotsPath = resolve(DIST, 'robots.txt');
if (existsSync(robotsPath) && /^Disallow:\s*\/\s*$/m.test(readFileSync(robotsPath, 'utf8'))) error('robots.txt bloquea todo el sitio');

// Resultado
for (const a of avisos) console.warn(`⚠ ${a}`);
if (errores.length) {
  for (const e of errores) console.error(`✗ ${e}`);
  console.error(`\nverificar-seo: ${errores.length} error(es). No se publica.`);
  process.exit(1);
}
console.log(`✓ SEO: «${title}» · ${eventos.length} eventos en JSON-LD y en el HTML · ${avisos.length} aviso(s)`);
