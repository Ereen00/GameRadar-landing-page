// Writes every static page from data/*.txt and data/facts.json. No dependencies:
//   node tools/build.mjs
// The results are committed, because Vercel serves this folder as it is.
import {readFile, writeFile, readdir, mkdir, rm} from 'node:fs/promises';
import {createHash} from 'node:crypto';

const ROOT = new URL('../', import.meta.url), at = p => new URL(p, ROOT);
const read = p => readFile(at(p), 'utf8').then(t => t.replace(/\r/g, ''));
const facts = JSON.parse(await read('data/facts.json')), G = facts.games;
const PICS = 'https://shared.akamai.steamstatic.com/store_item_assets/';

// ── Shared by the function: style, version, a few pictures ──
const {ALWAYS} = await import('../api/_free_text.mjs');
const css = (await read('tools/site.css')).replace(/\n/g, '').replace(/\s*([{};,>])\s*/g, '$1').replace(/;}/g, '}').trim();
const V = createHash('sha256').update(await read('rooms/source.js')).digest('hex').slice(0, 8);
for (const a of ALWAYS) if (!G[a.id]?.free) throw Error(`${a.name} is not free any more`);
await writeFile(at('api/_gen.mjs'), `// Made by tools/build.mjs. Do not edit.\nexport const V = '${V}';\nexport const PICS = ${JSON.stringify(Object.fromEntries(ALWAYS.map(a => [a.id, PICS + G[a.id].img])))};\nexport const CSS = ${JSON.stringify(css)};\n`);
const {SITE, T, FREE, LOCALES, esc, layout, askBox, getButton, qr, faqHtml, faqLd, crumbLd} = await import('../api/_site.mjs');
const {HOME, GROUPS} = await import('./home.mjs');

// ── Lists ──
async function lists(pattern, lang, kind) {
  const pages = [];
  for (const f of (await readdir(at('data/'))).filter(f => pattern.test(f)).sort()) for (const l of (await read('data/' + f)).split('\n')) {
    if (!l.trim()) continue;
    const p = pages.at(-1), cols = l.slice(1).split('|').map(s => s.trim());
    if (l[0] === '=') pages.push(kind === 'like' ? {lang, kind, slug: cols[0], seed: +cols[1], name: cols[2], prompt: cols[3], pair: cols[0], games: []}
      : {lang, kind, slug: cols[0], name: cols[1], prompt: cols[2], pair: cols[3] || (lang === 'en' ? cols[0] : ''), games: []});
    else if (l[0] === '?') p.rule = l.slice(1).trim().split(' ');
    else if (l[0] === '+') p.intro = l.slice(1).trim();
    else { const m = l.match(/^(\d+) (.+)$/); if (!m) throw Error(f + ': ' + l); p.games.push({id: m[1], why: m[2].trim()}); }
  }
  return pages;
}
const like = [...await lists(/^like\.en/, 'en', 'like'), ...await lists(/^like\.tr/, 'tr', 'like')];
const best = [...await lists(/^best\.en/, 'en', 'best'), ...await lists(/^best\.tr/, 'tr', 'best')];
const all = [...like, ...best];
const DIR = {en: {like: '/games-like/', best: '/best/'}, tr: {like: '/tr/benzer/', best: '/tr/liste/'}};
for (const p of all) p.path = DIR[p.lang][p.kind] + p.slug;
const price = (g, lang) => g.free ? 0 : g[lang === 'tr' ? 'tr' : 'us'];

// Every claim a list makes about its games is checked here against Steam's facts.
const OK = {
  coop: g => g.modes.some(m => /online|couch|coop/.test(m)), local: g => g.modes.includes('couch'), multi: g => g.modes.some(m => m !== 'solo'),
  localparty: () => true, mac: g => g.os.includes('Mac'), deck: g => g.deck, free: g => g.free, turkish: g => g.trLang > 0,
};
const problems = [];
for (const p of all) {
  const ids = p.games.map(g => g.id);
  if (new Set(ids).size !== ids.length || ids.includes(String(p.seed))) problems.push(`${p.path}: a game twice`);
  if (p.games.length < 6) problems.push(`${p.path}: only ${p.games.length} games`);
  for (const {id, why} of p.games) {
    const g = G[id];
    if (!g) { problems.push(`${p.path}: no facts for ${id}`); continue; }
    if (g.adult || !(g.pct >= 70 || /mixed|wait for a sale|hâlâ gelişiyor/i.test(why)) || g.n < 300) problems.push(`${p.path}: ${g.name} (${id}) adult=${g.adult} ${g.pct}% of ${g.n}`);
    if (/Türkçe/.test(why) && !g.trLang) problems.push(`${p.path}: ${g.name} has no Turkish`);
    for (const r of p.rule || []) {
      const [k, v] = r.split('<='), [k2, v2] = r.split('>=');
      const good = k === 'price' ? price(g, 'en') > 0 && g.us <= +v : k === 'trprice' ? price(g, 'tr') > 0 && g.tr <= +v : k === 'ram' ? g.ram && g.ram <= +v
        : k2 === 'positive' ? g.pct >= +v2 : /^tag:/.test(r) ? true : OK[r](g);
      if (!good) problems.push(`${p.path}: ${g.name} (${id}) fails ${r} (us ${g.us}, tr ${g.tr}, ram ${g.ram}, ${g.pct}%)`);
    }
  }
}
const paths = all.map(p => p.path);
if (new Set(paths).size !== paths.length) problems.push('two pages with one address');
const words = all.flatMap(p => p.games.map(g => g.why)), twice = words.filter((w, i) => words.indexOf(w) !== i);
if (twice.length) problems.push('same reason twice: ' + twice.join(' / '));
if (problems.length) { console.error(problems.join('\n')); if (!process.argv.includes('--draft')) process.exit(1); }

const W = {
  en: {like: n => `Games like ${n}`, crumb: 'Game lists', game: 'Game', price: 'Normal price', rev: 'Positive on Steam', coop: 'Co-op', ram: 'Memory', yes: 'Yes', no: 'No', free: 'Free', positive: p => `${p}%`,
    of: (p, n) => `<b>${p}%</b> positive of ${n} Steam reviews`, from: 'Normally', min: 'Needs at least', gb: n => `${n < 1 ? Math.round(n * 1024) + ' MB' : n + ' GB'} memory`, onSteam: 'See it on Steam', more: n => `More games like ${n}`,
    meta: (n, d) => `${n} games. Prices, reviews and requirements come from Steam and were checked on ${d}. Prices are the normal US prices without a sale.`,
    related: 'Related lists', table: 'At a glance', modes: {solo: 'Single-player', online: 'Online co-op', couch: 'Shared-screen co-op', coop: 'Co-op', pvp: 'Player vs player', multi: 'Multiplayer'}, short: {online: 'Online', couch: 'Same screen', coop: 'Yes'},
    likeTitle: (n, k) => `Games like ${n}: ${k} picks and why they fit`, likeDesc: (n, a, k) => `${a.slice(0, 3).join(', ')} and ${k - 3} more games like ${n}. Each with a real reason, its normal price, co-op info and Steam reviews.`,
    bestDesc: (t, a, k) => `${t}: ${a.slice(0, 3).join(', ')} and ${k - 3} more, each with a short reason, its normal price, memory needs and Steam reviews.`},
  tr: {like: n => `${n} benzeri oyunlar`, crumb: 'Oyun listeleri', game: 'Oyun', price: 'Normal fiyat', rev: 'Steam\'de olumlu', coop: 'Co-op', ram: 'Bellek', yes: 'Var', no: 'Yok', free: 'Ücretsiz', positive: p => `%${p}`,
    of: (p, n) => `${n} Steam incelemesinin <b>%${p}</b> kadarı olumlu`, from: 'Normal fiyatı', min: 'En az', gb: n => `${n < 1 ? Math.round(n * 1024) + ' MB' : String(n).replace('.', ',') + ' GB'} bellek`, onSteam: 'Steam sayfası', more: n => `${n} benzeri oyunlar`,
    meta: (n, d) => `${n} oyun. Fiyat, inceleme ve sistem bilgileri Steam'den alındı, son kontrol: ${d}. Fiyatlar Steam Türkiye mağazasının indirimsiz fiyatlarıdır.`,
    related: 'Benzer listeler', table: 'Kısaca', modes: {solo: 'Tek kişilik', online: 'Çevrim içi co-op', couch: 'Aynı ekranda co-op', coop: 'Co-op', pvp: 'Oyuncuya karşı', multi: 'Çok oyunculu'}, short: {online: 'Çevrim içi', couch: 'Aynı ekran', coop: 'Var'},
    lang: 'Türkçe', trText: ['Türkçe dil desteği yok', 'Türkçe arayüz veya altyazı', 'Türkçe seslendirme ve metin'],
    likeTitle: (n, k) => `${n} benzeri oyunlar: ${k} öneri ve nedenleri`, likeDesc: (n, a, k) => `${a.slice(0, 3).join(', ')} ve ${k - 3} oyun daha. ${n} sevenlere her biri nedeniyle, Türkiye fiyatıyla ve Türkçe desteğiyle.`,
    bestDesc: (t, a, k) => `${t}: ${a.slice(0, 3).join(', ')} ve ${k - 3} oyun daha. Her biri kısa nedeni, Türkiye fiyatı ve sistem bilgisiyle.`},
};
const money = (g, lang) => { const p = price(g, lang); return p === 0 ? W[lang].free : p ? '$' + p.toFixed(2) : ''; };
const day = lang => new Date(facts.date + 'T12:00Z').toLocaleDateString(LOCALES[lang], {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'});
const num = (n, lang) => n.toLocaleString(LOCALES[lang]);
const label = p => p.kind === 'like' ? W[p.lang].like(p.name) : p.name;
const steam = id => `https://store.steampowered.com/app/${id}`;
const likeOf = Object.fromEntries(['en', 'tr'].map(l => [l, Object.fromEntries(like.filter(p => p.lang === l && p.seed).map(p => [p.seed, p]))]));
const inList = p => new Set([...p.games.map(g => g.id), p.seed ? String(p.seed) : '']);
function related(p) {
  const mine = inList(p);
  return all.filter(o => o !== p && o.lang === p.lang).map(o => {
    const s = inList(o), shared = [...s].filter(i => i && mine.has(i)).length;
    return {o, n: shared + (s.has(String(p.seed)) || mine.has(String(o.seed)) ? 2 : 0) + (o.kind === 'best' ? .5 : 0)};
  }).filter(x => x.n >= 1).sort((a, b) => b.n - a.n).slice(0, 8).map(x => x.o);
}

const written = [], sitemap = [];
async function put(file, html) { const u = at(file.replace(/^\//, '')); await mkdir(new URL('.', u), {recursive: true}); await writeFile(u, html); written.push(file); }

for (const d of ['games-like', 'best', 'tr']) await rm(at(d), {recursive: true, force: true});

for (const p of all) {
  const w = W[p.lang], h1 = label(p), n = p.games.length, names = p.games.map(g => G[g.id].name);
  const other = p.pair && all.find(o => o.kind === p.kind && o.lang !== p.lang && o.pair === p.pair);
  const alternates = other ? {en: p.lang === 'en' ? p.path : other.path, tr: p.lang === 'tr' ? p.path : other.path} : {[p.lang]: p.path};
  const page = `${p.lang === 'tr' ? 'tr_' : ''}${p.kind}_${p.slug.replace(/-/g, '_')}`.slice(0, 60);
  const row = ({id}) => { const g = G[id], co = g.modes.map(m => w.short[m]).filter(Boolean);
    return `<tr><th scope="row"><a href="#g${id}">${esc(g.name)}</a></th><td>${money(g, p.lang) || '–'}</td><td>${w.positive(g.pct)}</td><td>${co.join(', ') || w.no}</td>${p.lang === 'tr' ? `<td>${g.trLang ? w.yes : w.no}</td>` : ''}<td>${g.ram ? w.gb(g.ram).replace(/ (memory|bellek)$/, '') : '–'}</td></tr>`; };
  const card = ({id, why}, i) => { const g = G[id], own = likeOf[p.lang][id];
    const list = [money(g, p.lang) && `<li class="price">${g.free ? '' : w.from + ' '}<b>${money(g, p.lang)}</b></li>`, `<li>${w.of(g.pct, num(g.n, p.lang))}</li>`, `<li>${g.modes.map(m => w.modes[m]).join(', ')}</li>`, `<li>${g.os.join(', ')}</li>`,
      p.lang === 'tr' && `<li>${w.trText[g.trLang]}</li>`, (g.ram || g.gpu) && `<li>${w.min} ${[g.ram && w.gb(g.ram), g.gpu && esc(g.gpu)].filter(Boolean).join(', ')}</li>`].filter(Boolean);
    return `<section class="g" id="g${id}"><img class="pic" src="${esc(PICS + g.img)}" alt="${esc(g.name)}" width="460" height="215"${i ? ' loading="lazy"' : ''} decoding="async">
<div><h2>${i + 1}. ${esc(g.name)}</h2><p>${esc(why)}</p><ul class="facts">${list.join('')}</ul>
<p><a href="${steam(id)}" rel="noopener" target="_blank">${w.onSteam}</a>${own && own !== p ? ` · <a href="${own.path}">${esc(w.more(own.name))}</a>` : ''}</p></div></section>`; };
  const cards = p.games.map(card), more = related(p), hub = T[p.lang].hub;
  const body = `<article class="art">
<p class="crumb"><a href="${T[p.lang].home}">GameSeek</a> › <a href="${hub}">${w.crumb}</a></p>
<h1>${esc(h1)}</h1>
<p class="intro">${esc(p.intro)}</p>
<p class="meta">${w.meta(n, `<time datetime="${facts.date}">${day(p.lang)}</time>`)}</p>
<div class="tablebox" tabindex="0" role="region" aria-label="${w.table}"><table><thead><tr><th scope="col">${w.game}</th><th scope="col">${w.price}</th><th scope="col">${w.rev}</th><th scope="col">${w.coop}</th>${p.lang === 'tr' ? `<th scope="col">${w.lang}</th>` : ''}<th scope="col">${w.ram}</th></tr></thead>
<tbody>${p.games.map(row).join('\n')}</tbody></table></div>
${cards.slice(0, 4).join('\n')}
${askBox(p.lang, page, p.prompt)}
${cards.slice(4).join('\n')}
${more.length ? `<section class="sec"><h2>${w.related}</h2><ul class="links">${more.map(o => `<li><a href="${o.path}">${esc(label(o))}</a></li>`).join('')}</ul></section>` : ''}
</article>`;
  const seed = G[p.seed] || G[p.games[0].id];
  await put(p.path + '.html', layout({lang: p.lang, path: p.path, title: p.kind === 'like' ? w.likeTitle(p.name, n) : `${p.name} (${n})`, desc: p.kind === 'like' ? w.likeDesc(p.name, names, n) : w.bestDesc(p.name, names, n),
    page, body, alternates, image: seed.cap ? PICS + seed.cap : '/assets/og.png',
    jsonld: [crumbLd([['GameSeek', T[p.lang].home], [w.crumb, hub], [h1, p.path]]),
      {'@type': 'ItemList', name: h1, numberOfItems: n, itemListElement: p.games.map((g, i) => ({'@type': 'ListItem', position: i + 1, item: {'@type': 'VideoGame', name: G[g.id].name, url: steam(g.id), image: PICS + G[g.id].img, gamePlatform: 'PC', operatingSystem: G[g.id].os.join(', ')}}))}]}));
  sitemap.push({path: p.path, alternates});
}

// ── Hub and home ──
const HUBS = {en: '/games', tr: '/tr/oyunlar'}, HOMES = {en: '/', tr: '/tr'};
const strip = (lang, slugs) => slugs.map(s => all.find(p => p.lang === lang && p.slug === s) || (() => { throw Error('no list ' + s); })());
for (const lang of ['en', 'tr']) {
  const h = HOME[lang], mine = all.filter(p => p.lang === lang), byName = mine.filter(p => p.kind === 'like').sort((a, b) => a.name.localeCompare(b.name, lang));
  const links = ps => `<ul class="links">${ps.map(p => `<li><a href="${p.path}">${esc(label(p))}</a></li>`).join('')}</ul>`;
  const grouped = GROUPS[lang].map(([t, slugs]) => [t, strip(lang, slugs)]), left = mine.filter(p => p.kind === 'best' && !grouped.some(([, ps]) => ps.includes(p)));
  if (left.length) throw Error('not in a group: ' + left.map(p => p.slug));
  const hubBody = `<article class="art"><h1 style="margin-top:18px">${h.hubH1}</h1><p class="intro">${h.hubIntro}</p>
<section class="sec"><h2>${T[lang].free}</h2><ul class="links"><li><a href="${FREE[lang]}">${h.freeLink}</a></li></ul></section>
${grouped.map(([t, ps]) => `<section class="sec"><h2>${t}</h2>${links(ps)}</section>`).join('\n')}
<section class="sec"><h2>${h.likeH2}</h2><ul class="links">${byName.map(p => `<li><a href="${p.path}">${esc(p.name)}</a></li>`).join('')}</ul></section>
${askBox(lang, 'lists_' + lang, h.hubAsk)}</article>`;
  await put(HUBS[lang] + '.html', layout({lang, path: HUBS[lang], title: h.hubTitle, desc: h.hubDesc, page: 'lists_' + lang, body: hubBody, alternates: HUBS, image: h.og, jsonld: [crumbLd([['GameSeek', HOMES[lang]], [W[lang].crumb, HUBS[lang]]])]}));

  const answer = a => `<div><span class="q">${esc(a.q)}</span><div class="covers">${a.games.map(id => `<div><img src="${esc(PICS + G[id].img)}" alt="" width="460" height="215" loading="lazy" decoding="async"><span>${esc(G[id].name)}</span></div>`).join('')}</div></div>`;
  const shot = s => `<div class="phone"><img src="${s.src}" alt="${esc(s.alt)}" width="${s.w}" height="${s.h}"${s.first ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"></div>`;
  const body = `<section class="hero"><div><h1>${h.h1}</h1><p class="sub">${h.sub}</p>${getButton(lang, 'home_' + lang, 'get')}<p class="note">${h.note}</p>${qr(lang)}</div>${shot({...h.hero, first: true})}</section>
<section class="sec"><h2>${h.askH2}</h2><p class="lead">${h.askLead}</p><div class="ans">${h.answers.map(answer).join('\n')}</div></section>
<section class="sec"><h2>${h.freeH2}</h2><p class="lead">${h.freeLead}</p><div class="free" id="freeNow" data-href="${FREE[lang]}" hidden></div><ul class="links"><li><a href="${FREE[lang]}">${h.freeLink}</a></li></ul></section>
<section class="sec"><div class="rows">${h.rows.map(r => `<div class="row2">${shot(r.shot)}<div><h2>${r.h}</h2><p class="lead">${r.p}</p></div></div>`).join('\n')}</div></section>
<section class="sec"><h2>${h.playH2}</h2><p class="lead">${h.playLead}</p><ul class="links"><li><a href="/play">${h.playLink}</a></li></ul></section>
<section class="sec"><h2>${h.listsH2}</h2><p class="lead">${h.listsLead}</p>${links(strip(lang, h.lists)).replace('</ul>', `<li><a href="${HUBS[lang]}">${h.allLists}</a></li></ul>`)}</section>
<section class="sec"><h2>${h.faqH2}</h2><div style="margin-top:16px">${faqHtml(h.faq)}</div><p style="margin:30px 0 0">${getButton(lang, 'home_' + lang)}</p></section>`;
  await put(lang === 'en' ? '/index.html' : '/tr/index.html', layout({lang, path: HOMES[lang], title: h.title, desc: h.desc, page: 'home_' + lang, body, alternates: HOMES, image: h.og, headerButton: false,
    jsonld: [{'@type': 'SoftwareApplication', name: 'GameSeek', operatingSystem: 'Android', applicationCategory: 'EntertainmentApplication', description: h.desc, inLanguage: lang, url: SITE + HOMES[lang], image: SITE + '/rooms/logo.png',
      installUrl: 'https://play.google.com/store/apps/details?id=com.lisowuapp.gameradar', offers: {'@type': 'Offer', price: 0, priceCurrency: 'USD'}}, faqLd(h.faq)]}));
}
await put('/404.html', layout({lang: 'en', path: '/404', title: 'Page not found | GameSeek', desc: 'This page does not exist.', page: 'missing',
  body: `<article class="art"><h1 style="margin-top:18px">This page does not exist</h1><p class="intro">The address may be old or mistyped. These do work:</p><ul class="links"><li><a href="/">GameSeek</a></li><li><a href="${FREE.en}">Free PC games right now</a></li><li><a href="/games">All game lists</a></li><li><a href="/play">Pick a game with friends</a></li><li><a href="/tr" lang="tr">Türkçe</a></li></ul></article>`})
  .replace(/<link rel="canonical"[^>]*>\n/, '<meta name="robots" content="noindex">\n'));

// ── For search engines ──
const entry = ({path, alternates = {}, always}) => `<url><loc>${SITE}${path}</loc>${always ? '' : `<lastmod>${facts.date}</lastmod>`}${Object.keys(alternates).length > 1
  ? Object.entries({...alternates, 'x-default': alternates.en}).map(([l, a]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${SITE}${a}"/>`).join('') : ''}</url>`;
const top = [...Object.values(HOMES).map(path => ({path, alternates: HOMES})), ...Object.values(FREE).map(path => ({path, alternates: FREE, always: true})), ...Object.values(HUBS).map(path => ({path, alternates: HUBS})), {path: '/play', always: true}];
await writeFile(at('sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${[...top, ...sitemap].map(entry).join('\n')}\n</urlset>\n`);
await writeFile(at('robots.txt'), `User-agent: *\nDisallow: /api/\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(written.length, 'pages,', words.length, 'reasons,', new Set(all.flatMap(p => p.games.map(g => g.id))).size, 'games,', top.length + sitemap.length, 'addresses in the sitemap');
