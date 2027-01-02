// Tells Bing, Yandex, Seznam and others (IndexNow) about new or changed pages. Google
// does not take part. Run after a deploy, not before: the key file must be online.
//   node tools/indexnow.mjs            shows what would be sent
//   node tools/indexnow.mjs --send     sends it
// Add a word to send only matching addresses:  node tools/indexnow.mjs --send /tr/
import {readFile} from 'node:fs/promises';

const HOST = 'gameseek-landing-page.vercel.app', KEY = '9762e9c9fb9b15ec30fb4bd1cd02d0f4'; // public by design, served as /KEY.txt
const args = process.argv.slice(2), only = args.find(a => a !== '--send') || '';
const xml = await readFile(new URL('../sitemap.xml', import.meta.url), 'utf8');
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]).filter(u => u.includes(only));
if (!urlList.length || urlList.some(u => new URL(u).host !== HOST)) throw Error('No addresses, or one of another site');
if (!args.includes('--send')) { console.log(urlList.join('\n')); console.log(`\n${urlList.length} addresses. Nothing was sent; add --send.`); process.exit(); }
const key = await fetch(`https://${HOST}/${KEY}.txt`).then(r => r.ok ? r.text() : '');
if (key.trim() !== KEY) throw Error('The key file is not online yet. Deploy first.');
const r = await fetch('https://api.indexnow.org/indexnow', {method: 'POST', headers: {'Content-Type': 'application/json; charset=utf-8'},
  body: JSON.stringify({host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList})});
console.log(r.status, r.status === 200 || r.status === 202 ? `accepted ${urlList.length} addresses` : await r.text());
