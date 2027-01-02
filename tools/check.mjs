// Checks the finished site on a running server (local or live):
//   node tools/check.mjs http://127.0.0.1:4173
// Every address of the sitemap, every link, anchor, picture of our own, canonical,
// language pair, title, description and structured data. Exit code 1 if anything is wrong.
import {readFile} from 'node:fs/promises';

const BASE = process.argv[2], xml = await readFile(new URL('../sitemap.xml', import.meta.url), 'utf8');
if (!BASE) throw Error('Give the address of the server');
const SITE = xml.match(/<loc>(https:\/\/[^/<]+)/)[1], bad = [], pages = new Map(), outside = new Set(), titles = new Map();
const get = p => fetch(BASE + p, {redirect: 'manual', headers: {'Accept-Language': 'en'}});
const todo = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].slice(SITE.length) || '/'), listed = new Set(todo);
const seen = new Set(todo), anchors = [], files = new Set(), from = new Map();
for (let p; p = todo.shift();) {
  const r = await get(p);
  if (r.status !== 200) { bad.push(`${p}: HTTP ${r.status}, linked from ${from.get(p) || 'the sitemap'}`); continue; }
  if (!/text\/html/.test(r.headers.get('content-type'))) continue;
  const h = await r.text(), one = re => h.match(re)?.[1], ids = [...h.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  pages.set(p, {ids: new Set(ids), alt: Object.fromEntries([...h.matchAll(/hreflang="([\w-]+)" href="(https:[^"]+)"/g)].map(m => [m[1], m[2].slice(SITE.length) || '/']))});
  if (ids.length !== new Set(ids).size) bad.push(p + ': an id twice');
  for (const m of h.matchAll(/<(?:a|link)\s[^>]*?href="([^"]+)"/g)) {
    const u = new URL(m[1].replace(/&amp;/g, '&'), SITE + p);
    if (u.origin !== SITE) { if (/^http/.test(u.protocol)) outside.add(u.href); continue; }
    if (u.hash) anchors.push([p, u.pathname, decodeURIComponent(u.hash.slice(1))]);
    if (!seen.has(u.pathname)) { seen.add(u.pathname); from.set(u.pathname, p); todo.push(u.pathname); }
  }
  for (const m of h.matchAll(/(?:src|content)="((?:https:\/\/gameseek[^"/]*)?\/(?:assets|rooms)\/[^"]+)"/g)) files.add(m[1].replace(SITE, ''));
  if (!listed.has(p)) continue;
  const title = one(/<title>([^<]*)/), desc = one(/<meta name="description" content="([^"]*)/);
  if (!title || titles.has(title)) bad.push(`${p}: title missing or the same as ${titles.get(title)}`);
  titles.set(title, p);
  if (p === '/play') continue;
  if (!desc || desc.length > 260) bad.push(`${p}: description of ${desc?.length} characters`);
  if ((h.match(/<h1[\s>]/g) || []).length !== 1) bad.push(p + ': not exactly one h1');
  if (one(/<link rel="canonical" href="([^"]+)/) !== SITE + p) bad.push(p + ': wrong canonical');
  if (/<img(?![^>]*\salt=)/.test(h)) bad.push(p + ': picture without alt');
  if (/undefined|NaN|\[object/.test(h)) bad.push(p + ': undefined, NaN or [object in the text');
  if (/railway\.app/.test(h)) bad.push(p + ': names the server');
  for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { const o = JSON.parse(m[1]); if (/ratingValue|aggregateRating/.test(m[1])) bad.push(p + ': a rating in ' + o['@type']); }
}
for (const [p, {alt}] of pages) for (const [l, q] of Object.entries(alt)) if (l !== 'x-default' && pages.get(q) && !Object.values(pages.get(q).alt).includes(p)) bad.push(`${p}: ${q} does not point back`);
for (const [p, q, id] of anchors) if (!pages.get(q)?.ids.has(id)) bad.push(`${p}: no #${id} in ${q}`);
for (const f of files) { const r = await get(f); if (r.status !== 200) bad.push(`${f}: HTTP ${r.status}`); }
const missing = await get('/no-such-page'); if (missing.status !== 404) bad.push('a wrong address answers ' + missing.status);
console.log(`${pages.size} pages, ${seen.size} internal addresses, ${anchors.length} anchors, ${files.size} own files, ${outside.size} outside links`);
if (process.argv.includes('--outside')) console.log([...outside].filter(u => !/store\.steampowered\.com\/app|referrer=/.test(u)).join('\n'));
console.log(bad.length ? bad.join('\n') : 'nothing wrong');
process.exitCode = bad.length ? 1 : 0;
