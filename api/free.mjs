// "Free PC games right now", made on request and kept by Vercel's CDN, so the
// list is never older than about an hour and the stores are asked rarely.
// Epic's own list gives exact end times; GamerPower (free API, asks for a visible
// link) adds GOG, Steam and smaller Epic giveaways. No keys, no visitor data.
import {SITE, T, FREE, LOCALES, LANG_NAMES, esc, layout, askBox, faqHtml, faqLd, crumbLd} from './_site.mjs';
import {S, ALWAYS} from './_free_text.mjs';
import {PICS} from './_gen.mjs';

const UA = {'User-Agent': 'Mozilla/5.0 (compatible; FreeGamesPage/1.0)'};
const COUNTRY = {en: 'US', tr: 'TR', de: 'DE', es: 'ES', pt: 'BR', pl: 'PL', ru: 'US'};
const EPIC_PAGE = {en: 'en-US', tr: 'tr', de: 'de', es: 'es-ES', pt: 'pt-BR', pl: 'pl', ru: 'ru'};
const SLUG = /^[a-z0-9][a-z0-9-]*$/;
// Stores people already use; itch.io and key sites also give away adult games. Games
// that normally cost less than $5 are mostly filler and are left out too (see the FAQ).
const STORES = {'Epic Games Store': 'Epic Games', GOG: 'GOG', Steam: 'Steam', Ubisoft: 'Ubisoft', 'Battle.net': 'Battle.net', Origin: 'EA'};
const ADULT = /\b(hentai|nsfw|sex|sexy|sexual|erotic|ero|porn|adults? only|waifu|nude|18\+|succubus|lewd)\b/i;
const KEEP = 15 * 60e3;
const memory = new Map();

async function cached(key, load) {
  const hit = memory.get(key);
  if (hit && Date.now() - hit.at < KEEP) return hit.value;
  try {
    const value = await load();
    memory.set(key, {at: Date.now(), value});
    return value;
  } catch (e) {
    console.error(`[free] ${key}: ${e.name}`);
    return hit?.value ?? null; // old list: ended giveaways are left out below
  }
}
const json = async url => {
  const r = await fetch(url, {headers: UA, signal: AbortSignal.timeout(7000)});
  if (!r.ok) throw Error('HTTP ' + r.status);
  return r.json();
};
// Epic's originals weigh half a megabyte; its CDN makes smaller ones on request.
const small = u => /^https:\/\/cdn1\.epicgames\.com\/[^?]+$/.test(u || '') ? u + '?h=360&quality=medium&resize=1&w=640' : u;
const key = t => t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');

export function parseEpic(elements, lang, now) {
  const on = [], next = [];
  for (const e of elements) {
    const slug = [...(e.offerMappings || []), ...(e.catalogNs?.mappings || [])].map(m => m.pageSlug)
      .concat((e.productSlug || '').replace(/\/home$/, '')).find(s => s && SLUG.test(s));
    const image = ['OfferImageWide', 'DieselStoreFrontWide', 'Thumbnail', 'OfferImageTall'].map(k => e.keyImages?.find(i => i.type === k)?.url).find(Boolean);
    const offers = kind => (e.promotions?.[kind] || []).flatMap(g => g.promotionalOffers || []).filter(o => o.discountSetting?.discountPercentage === 0 && o.endDate);
    const row = o => ({title: e.title, store: 'Epic Games', image: small(image), start: o.startDate, end: o.endDate, exact: true,
      url: `https://store.epicgames.com/${EPIC_PAGE[lang]}/` + (slug ? 'p/' + slug : 'free-games')});
    const live = offers('promotionalOffers').find(o => Date.parse(o.startDate) <= now && now < Date.parse(o.endDate));
    if (live) { if (!on.some(g => g.title === e.title)) on.push(row(live)); continue; }
    const soon = offers('upcomingPromotionalOffers').find(o => Date.parse(o.startDate) > now);
    if (soon) next.push(row(soon));
  }
  return {on, next: next.sort((a, b) => Date.parse(a.start) - Date.parse(b.start))};
}

export function parseGamerPower(rows, now) {
  return rows.map(r => {
    const title = (r.title || '').replace(/\s*(\([^()]*\))?\s*Giveaway\s*$/i, '');
    const store = (r.platforms || '').split(',').map(p => STORES[p.trim()]).find(Boolean);
    const end = Date.parse((r.end_date || '').replace(' ', 'T') + 'Z'), worth = parseFloat((r.worth || '').replace('$', ''));
    return {title, store, image: r.image, url: r.open_giveaway_url, end: end ? new Date(end).toISOString() : null, worth, type: r.type, status: r.status, exact: false, via: true};
  }).filter(g => g.store && g.type === 'Game' && g.status === 'Active' && g.worth >= 5 && g.end && Date.parse(g.end) > now
    && /^https:\/\/www\.gamerpower\.com\//.test(g.url || '') && /^https:\/\//.test(g.image || '')
    && !/\bkey\b/i.test(g.title) && !ADULT.test(g.title)).sort((a, b) => b.worth - a.worth);
}

export async function load(lang, now = Date.now()) {
  const country = COUNTRY[lang];
  const [epic, gp] = await Promise.all([
    cached('epic-' + country, async () => (await json(`https://store-site-backend-static.ak.epicgames.com/freeGamesPromotions?locale=en-US&country=${country}&allowCountries=${country}`)).data.Catalog.searchStore.elements),
    cached('gp', async () => { const j = await json('https://www.gamerpower.com/api/giveaways?platform=pc&type=game'); return Array.isArray(j) ? j : []; }),
  ]);
  const own = parseEpic(epic || [], lang, now), more = parseGamerPower(gp || [], now);
  for (const g of own.on) g.worth = more.find(m => key(m.title) === key(g.title))?.worth;
  const seen = new Set(own.on.map(g => key(g.title)));
  return {ok: !!(epic || gp), on: [...own.on, ...more.filter(g => !seen.has(key(g.title)))].slice(0, 18), next: own.next.slice(0, 4)};
}

export function page(lang, data, now = Date.now()) {
  const s = S[lang], loc = LOCALES[lang], path = FREE[lang];
  const day = (d, o) => new Date(d).toLocaleString(loc, {day: 'numeric', month: 'long', timeZone: 'UTC', ...o});
  const until = g => g.exact
    ? s.until.replace('{d}', `<time datetime="${g.end}" data-exact>${day(g.end, {hour: 'numeric', minute: '2-digit'})} UTC</time>`)
    : s.until.replace('{d}', `<time datetime="${g.end}">${day(g.end)}</time>`);
  const card = (g, i) => `<article class="fg" data-end="${g.end}"><img src="${esc(g.image || '/assets/og.png')}" alt="${esc(g.title)}" width="460" height="259"${i > 2 ? ' loading="lazy"' : ''} referrerpolicy="no-referrer">
<div><h2>${esc(g.title)}</h2><p><b>${esc(g.store)}</b> · ${until(g)}${g.worth ? `<br>${s.worth.replace('{p}', `$${g.worth.toFixed(2)}`)}` : ''}</p>
<a class="btn" href="${esc(g.url)}" rel="noopener nofollow" target="_blank">${s.claim.replace('{s}', esc(g.store))}</a></div></article>`;
  const big = data.on.slice(0, 2).map(g => g.title), month = new Date(now).toLocaleString(loc, {month: 'long', year: 'numeric', timeZone: 'UTC'});
  const desc = big.length ? s.desc.replace('{g}', big.join(', ')) : s.descEmpty;
  const checked = s.checked.replace('{d}', `<time datetime="${new Date(now).toISOString()}">${day(now, {hour: 'numeric', minute: '2-digit'})} UTC</time>`);
  const body = `<article class="art">
<h1 style="margin-top:18px">${s.h1}</h1>
<p class="intro">${s.intro}</p>
<p class="meta">${checked}</p>
${data.on.length ? `<div class="free">${data.on.map(card).join('\n')}</div>` : `<p class="lead">${data.ok ? s.none : s.down} <a href="https://store.epicgames.com/${EPIC_PAGE[lang]}/free-games" rel="noopener">Epic Games</a> · <a href="https://www.gamerpower.com/giveaways/pc" rel="noopener">GamerPower</a></p>`}
<p class="meta">${s.via} <a href="https://www.gamerpower.com" rel="noopener">GamerPower.com</a>. ${s.regions}</p>
${data.next.length ? `<section class="sec"><h2>${s.nextTitle}</h2><ul class="links">${data.next.map(g => `<li><a href="${esc(g.url)}" rel="noopener nofollow"><b>${/^mystery game/i.test(g.title) ? s.mystery : esc(g.title)}</b><br><span class="note">${s.from.replace('{d}', day(g.start))}</span></a></li>`).join('')}</ul></section>` : ''}
${askBox(lang, 'free_' + lang, s.ask)}
<section class="sec"><h2>${s.alwaysTitle}</h2><p class="lead">${s.alwaysLead}</p>
<div class="free">${ALWAYS.map(a => `<article class="fg"><img src="${PICS[a.id]}" alt="${esc(a.name)}" width="460" height="215" loading="lazy" style="aspect-ratio:460/215">
<div><h3>${esc(a.name)}</h3><p>${a[lang]}</p><a class="btn" href="https://store.steampowered.com/app/${a.id}" rel="noopener" target="_blank">${s.steam}</a></div></article>`).join('\n')}</div></section>
<section class="sec"><h2>${s.faqTitle}</h2><div style="margin-top:16px">${faqHtml(s.faq)}</div></section>
</article>`;
  return layout({lang, path, title: s.title.replace('{m}', month), desc, page: 'free_' + lang, body, alternates: FREE, image: '/assets/og-free.png',
    jsonld: [crumbLd([['GameSeek', T[lang].home], [T[lang].free, path]]), faqLd(s.faq),
      ...(data.on.length ? [{'@type': 'ItemList', name: s.h1, itemListElement: data.on.map((g, i) => ({'@type': 'ListItem', position: i + 1,
        item: {'@type': 'VideoGame', name: g.title, url: g.url, image: g.image, gamePlatform: 'PC', offers: {'@type': 'Offer', price: 0, priceCurrency: 'USD', availabilityEnds: g.end, url: g.url}}}))}] : [])]});
}

export default async function handler(req, res) {
  const url = new URL(req.url, SITE);
  // After a rewrite the address may still be the public one.
  const asked = url.searchParams.get('lang') || req.query?.lang || Object.keys(FREE).find(l => FREE[l] === url.pathname);
  const lang = LANG_NAMES[asked] ? asked : 'en';
  const data = await load(lang);
  res.statusCode = data.ok ? 200 : 503;
  res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
  res.setHeader('Vercel-CDN-Cache-Control', data.ok ? 's-maxage=900, stale-while-revalidate=2700, stale-if-error=21600' : 'no-store');
  if (url.searchParams.get('format') === 'json') {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    return res.end(JSON.stringify({games: data.on.map(({title, store, image, end}) => ({title, store, image, end}))}));
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.end(page(lang, data));
}
