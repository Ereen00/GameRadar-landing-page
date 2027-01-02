// Refreshes data/facts.json (names, normal prices, reviews, languages, minimum specs)
// for every game named in data/*.txt. Public Steam endpoints, no key, one request at
// a time. Run by hand when prices look old:  node tools/facts.mjs && node tools/build.mjs
import {readFile, writeFile, readdir} from 'node:fs/promises';

const DATA = new URL('../data/', import.meta.url), FILE = new URL('facts.json', DATA);
const UA = {'User-Agent': 'Mozilla/5.0 (compatible; GameSeek/1.1)'};
const wait = ms => new Promise(r => setTimeout(r, ms));
const TURKISH = 21; // Steam's ELanguage number
const pic = (x, k) => x.assets[k] ? x.assets.asset_url_format.replace('${FILENAME}', x.assets[k]) : undefined;

async function get(url) {
  for (let n = 1; ; n++) {
    try {
      const r = await fetch(url, {headers: UA, signal: AbortSignal.timeout(30e3)});
      if (r.ok) return await r.json();
      throw Error('HTTP ' + r.status);
    } catch (e) {
      if (n === 4) throw e;
      console.log('retry', e.message); await wait(45e3 * n);
    }
  }
}
const parts = (a, n) => Array.from({length: Math.ceil(a.length / n)}, (_, i) => a.slice(i * n, i * n + n));
const text = h => (h || '').replace(/<br\s*\/?>|<\/li>|<\/p>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&nbsp;| /g, ' ')
  .replace(/&(reg|trade|copy);|[®™©]/g, '').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&#0?39;/g, "'").replace(/&quot;/g, '"');

/** Memory in GB and graphics line from Steam's minimum requirements. */
export function specs(html) {
  const t = text(html);
  const m = t.match(/(?:memory|ram)\s*:?\s*\*?\s*:?\s*(\d+(?:[.,]\d+)?)\s*(mb|gb|go)/i) || t.match(/(\d+(?:[.,]\d+)?)\s*(mb|gb|go)\s*(?:of\s*)?(?:system\s*)?(?:ram|memory)/i);
  const g = t.match(/(?:graphics|video(?:\s*card)?|gpu)\s*:\s*([^\n]+)/i);
  const gb = m ? parseFloat(m[1].replace(',', '.')) / (/mb/i.test(m[2]) ? 1024 : 1) : null;
  const gpu = g ? g[1].trim().replace(/\s+/g, ' ').replace(/[.;,]$/, '') : null;
  return {ram: gb && gb <= 64 ? Math.round(gb * 100) / 100 : null, gpu: gpu && gpu.length <= 90 ? gpu : null};
}

if (process.argv[1]?.endsWith('facts.mjs')) {
  const ids = new Set();
  for (const f of (await readdir(DATA)).filter(f => f.endsWith('.txt'))) {
    for (const l of (await readFile(new URL(f, DATA), 'utf8')).split('\n')) {
      const m = l.match(/^(\d+) /) || (/^like/.test(f) && l.match(/^= [^|]+\| *(\d+) *\|/));
      if (m && m[1] !== '0') ids.add(+m[1]);
    }
  }
  const old = await readFile(FILE, 'utf8').then(JSON.parse).catch(() => ({games: {}}));
  const all = [...ids].sort((a, b) => a - b), games = {};
  for (const p of parts(all, 50)) {
    const q = {ids: p.map(appid => ({appid})), context: {language: 'english', country_code: 'US', steam_realm: 1},
      data_request: {include_assets: true, include_platforms: true, include_reviews: true, include_basic_info: true, include_supported_languages: true}};
    for (const x of (await get('https://api.steampowered.com/IStoreBrowseService/GetItems/v1/?input_json=' + encodeURIComponent(JSON.stringify(q)))).response.store_items) {
      if (x.success !== 1 || !x.assets?.header) { console.log('no data', x.id); continue; }
      const r = x.reviews?.summary_filtered || {}, c = x.categories?.supported_player_categoryids || [], has = (...n) => n.some(k => c.includes(k));
      const lang = (x.supported_languages || []).find(l => l.elanguage === TURKISH && l.supported);
      games[x.appid] = {name: x.name.replace(/[™®©]/g, '').replace(/\s+/g, ' ').trim(), img: pic(x, 'header'), cap: pic(x, 'main_capsule'),
        pct: r.percent_positive, n: r.review_count, free: !!x.is_free,
        modes: [has(2) && 'solo', has(38) && 'online', has(39) && 'couch', has(9) && !has(38, 39) && 'coop', has(36, 20, 49) && 'pvp', has(1) && !has(9, 36, 38, 49, 20) && 'multi'].filter(Boolean),
        os: [x.platforms?.windows && 'Windows', x.platforms?.mac && 'Mac', x.platforms?.steamos_linux && 'Linux'].filter(Boolean),
        deck: x.platforms?.steam_deck_compat_category === 3, trLang: lang ? (lang.full_audio ? 2 : 1) : 0, adult: (x.content_descriptorids || []).includes(3),
        ram: old.games[x.appid]?.ram, gpu: old.games[x.appid]?.gpu};
    }
    await wait(1200);
  }
  for (const [cc, k] of [['us', 'us'], ['tr', 'tr']]) for (const p of parts(Object.keys(games), 50)) {
    const d = await get(`https://store.steampowered.com/api/appdetails?appids=${p.join(',')}&cc=${cc}&filters=price_overview`);
    for (const i of p) { const o = d[i]?.data?.price_overview; if (o) games[i][k] = o.initial / 100; if (o && o.currency !== 'USD') console.log('currency', i, cc, o.currency); }
    await wait(1600);
  }
  for (const i of Object.keys(games)) if (games[i].ram === undefined) {
    const d = (await get(`https://store.steampowered.com/api/appdetails?appids=${i}&cc=us&l=english`))[i]?.data;
    Object.assign(games[i], specs(d?.pc_requirements?.minimum));
    await wait(1600);
  }
  const rows = Object.entries(games).map(([i, g]) => JSON.stringify(i) + ':' + JSON.stringify(g));
  await writeFile(FILE, `{"date":"${new Date().toISOString().slice(0, 10)}","games":{\n${rows.join(',\n')}\n}}\n`);
  console.log(rows.length, 'games; without a price:', Object.keys(games).filter(i => !games[i].free && !games[i].us).join(' ') || 'none');
}
