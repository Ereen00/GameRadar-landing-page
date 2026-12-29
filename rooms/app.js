'use strict';
const DB = 'https://yczwkmdcmbhbxujfqmgv.supabase.co/rest/v1/rpc/';
const KEY = 'sb_publishable_HvqPH8c5CT8A-kHKAKFKzw_H0n5_VHz'; // public by design, the same as in the app
const API = 'https://web-production-a21c5.up.railway.app';
const PLAY = 'https://play.google.com/store/apps/details?id=com.lisowuapp.gameradar';
const GENRES = ['Action', 'Adventure', 'RPG', 'Strategy', 'Simulation', 'Casual', 'Indie', 'Racing', 'Sports', 'Massively Multiplayer'];
const MODES = [['any', 'All multiplayer'], ['coop', 'Co-op'], ['versus', 'Versus'], ['local', 'Same screen']];
const SYMBOL = {GB: '£', EU: '€', CH: 'CHF ', RU: '₽', PL: 'zł', BR: 'R$', JP: '¥', NO: 'kr ', ID: 'Rp ', MY: 'RM ', PH: '₱', SG: 'S$', TH: '฿',
  VN: '₫', KR: '₩', UA: '₴', MX: 'Mex$', CA: 'CDN$', AU: 'A$', NZ: 'NZ$', CN: '¥', IN: '₹', CL: 'CLP$', PE: 'S/.', CO: 'COL$', ZA: 'R', HK: 'HK$',
  TW: 'NT$', SA: 'SR ', AE: 'AED ', IL: '₪', KZ: '₸', KW: 'KD ', QA: 'QR ', CR: '₡', UY: '$U'};
// Rough value of one dollar, only to offer sensible price steps.
const SCALE = {JP: 100, KR: 1000, RU: 50, IN: 50, ID: 10000, VN: 20000, CL: 500, CO: 2500, TW: 30, PH: 40, TH: 25, MX: 15, UA: 25, PL: 4, BR: 3,
  NO: 10, CN: 5, HK: 8, ZA: 10, CR: 400, UY: 30, KZ: 300, SA: 4, AE: 4, QA: 4, IL: 4, PE: 3};
const TICKS = [40, 90, 149, 196, 233, 281, 350, 429, 510, 593, 663, 713, 749, 793, 837, 880, 923, 967, 1013, 1057, 1103, 1147, 1193, 1239, 1291,
  1337, 1383, 1429, 1480, 1529, 1583, 1634, 1686, 1737, 1790, 1842, 1900, 1957, 2013, 2069, 2131, 2187, 2245, 2306, 2373, 2440, 2507, 2572, 2642,
  2717, 2790, 2862, 2939, 3019, 3102, 3189, 3279, 3372, 3468, 3571, 3681, 3798, 3921, 4048, 4193, 4357, 4544, 4780, 5140];
const END = 5600, PEG = Math.PI / 8;
const COLORS = ['#6C5CE7', '#FF7A59', '#2D9CDB', '#D94E8F', '#1FA97A', '#C9861A', '#8E5BD9', '#C94A3A'];
const ERRORS = {room_not_found: 'There is no room with this code.', room_full: 'This room is full (8 people).', room_closed: 'This room has closed.',
  bag_too_small: 'The wheel needs at least 2 games without a veto.', busy: 'Too many new rooms right now. Try again in a minute.',
  bad_profile: 'That doesn\'t look like a Steam profile link, name or friend code.', profile_not_found: 'No Steam profile found. Check the link or the name.',
  library_private: 'Steam doesn\'t show your games. In Steam, open Edit Profile > Privacy Settings, set "Game details" to public and try again.',
  steam_unavailable: 'Steam can\'t be reached right now. Try again later.'};

const main = document.getElementById('main'), dialog = document.getElementById('wheel');
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { /* private window */ } },
};
const asked = (new URLSearchParams(location.search).get('s') || '').toLowerCase();
if (/^c_[a-z0-9]{2,10}$/.test(asked)) store.set('creator', asked);
const source = asked || store.get('creator') || '';
const urlCode = (location.pathname.match(/^\/r\/([A-Za-z0-9]{6})$/) || [])[1]?.toUpperCase();
let me = null, state = null, setup = null, clock = 0, trip = 1e9, shown = null, timer = 0, sound = null, drawn = '';

/** el('p.dim', {onclick}, 'text', child…). Text is never read as HTML. */
function el(spec, props, ...kids) {
  const [tag, ...cls] = spec.split('.');
  const n = document.createElement(tag || 'div');
  if (cls.length) n.className = cls.join(' ');
  for (const [k, v] of Object.entries(props || {})) k in n ? n[k] = v : n.setAttribute(k, v);
  n.append(...real(kids));
  return n;
}
const real = kids => kids.flat().filter(k => k != null && k !== false && k !== 0);
const put = (node, ...kids) => node.replaceChildren(...real(kids));
const say = e => ERRORS[e.message] || 'Connection problem. Try again.';
const hit = event => fetch(API + '/web/hit', {method: 'POST', keepalive: true, headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({event, source})}).catch(() => {});

async function ask(url, options) {
  const r = await fetch(url, {signal: AbortSignal.timeout(20000), ...options});
  const text = await r.text(), j = text ? JSON.parse(text) : null;
  if (!r.ok) throw Error(j?.message || j?.detail || 'failed');
  return j;
}
const db = (name, body) => ask(DB + name, {method: 'POST', headers: {apikey: KEY, 'Content-Type': 'application/json'}, body: JSON.stringify(body)});
const mine = more => ({p_code: me.code, p_secret: me.secret, ...more});

/** Runs a change, disables its button meanwhile and shows what went wrong. */
async function run(button, box, work) {
  button.disabled = true;
  if (box) box.textContent = '';
  try { await work(); } catch (e) {
    if (e.message === 'room_closed') return closed();
    if (box) box.textContent = say(e); else alertLine(say(e));
  } finally { button.disabled = false; }
}
function alertLine(text) { const n = document.getElementById('roomErr'); if (n) n.textContent = text; }

// ── Start page ───────────────────────────────────────────────────────────────

function nameForm(title, action, needsCode) {
  const name = el('input', {maxLength: 20, autocomplete: 'nickname', value: store.get('name') || '', placeholder: 'What your friends call you', id: 'n' + title.length});
  const code = needsCode && el('input.code', {maxLength: 6, autocomplete: 'off', placeholder: 'ABC234', id: 'roomCode'});
  const err = el('p.err', {role: 'alert'}), go = el('button.main.wide', {type: 'submit'}, title);
  return el('form.card', {onsubmit(e) {
    e.preventDefault();
    if (!name.value.trim()) { err.textContent = 'Type a name first.'; return name.focus(); }
    if (code && !/^[A-Za-z0-9]{6}$/.test(code.value.trim())) { err.textContent = 'The code has 6 letters or numbers.'; return code.focus(); }
    run(go, err, () => { store.set('name', name.value.trim()); return action(name.value.trim(), code && code.value.trim().toUpperCase()); });
  }}, el('label', {htmlFor: name.id}, 'Your name'), name, code && [el('label', {htmlFor: code.id}, 'Room code'), code], go, err);
}
async function create(name) {
  setup = setup || await ask(API + '/web/setup');
  enter(await db('group_create', {p_name: name, p_region: setup.region}));
  hit('create');
}
async function join(name, code) {
  enter(await db('group_join', {p_code: code, p_name: name}));
  hit('join');
}
function enter(j) {
  me = {code: j.code, secret: j.secret};
  store.set('room', me);
  history.replaceState(null, '', '/r/' + me.code);
  state = null; drawn = ''; shown = null;
  openRoom(true);
}
function home() {
  if (urlCode) {
    put(main, el('h1', null, 'You\'re invited: what can we all play?'),
      el('p.lead', null, 'Add your PC, budget and Steam library. GameSeek finds games the whole group can run, and one wheel picks for everyone.'),
      nameForm('Join room ' + urlCode, name => join(name, urlCode)),
      el('p.small', null, 'No sign-up, no install. The room is deleted after a day.'));
    return;
  }
  const saved = store.get('room');
  put(main, el('h1', null, 'What can your whole squad actually play?'),
    el('p.lead', null, 'One friend has a potato PC, one has no money, nobody can decide. Everyone adds their limits, GameSeek finds what fits all of you, and one shared wheel ends the argument.'),
    saved && el('p', null, el('a.btn', {href: '/r/' + saved.code}, 'Back to room ' + saved.code)),
    el('.two', null, el('div', null, el('h2', null, 'Start a room'), nameForm('Create a room', create)),
      el('div', null, el('h2', null, 'Got a code?'), nameForm('Join', join, true))),
    el('ul.steps', null, el('li', null, el('b', null, '1. Send the link'), 'Up to 8 friends open it in the browser or on the phone.'),
      el('li', null, el('b', null, '2. Set your limits'), 'Graphics card, highest price, Steam library. Nobody sees whose PC is the weakest.'),
      el('li', null, el('b', null, '3. Spin'), 'Veto what you hate. The same wheel turns on every screen and stops on one game.')),
    el('p.small', null, 'Free, no sign-up. More than 10,000 PC games with Steam prices for your region.'));
}

// ── Room ─────────────────────────────────────────────────────────────────────

function closed() {
  clearTimeout(timer); store.set('room', null); me = state = null;
  put(main, el('h1', null, 'This room has closed'), el('p.lead', null, 'Rooms are deleted after a day, or when everyone has left.'), el('a.btn.main', {href: '/play'}, 'New room'));
}
async function openRoom(fresh) {
  put(main, el('p.dim', null, 'Opening the room…'));
  try {
    setup = setup || await ask(API + '/web/setup');
    await load();
    if (!me) return;
    skeleton();
    draw();
    const limits = store.get('limits');
    if (fresh && limits) { await db('group_set_me', mine(toServer(limits))); await load(); draw(); }
  } catch (e) {
    put(main, el('p.err', null, say(e)), el('button', {onclick: () => openRoom(fresh)}, 'Try again'));
    return;
  }
  schedule();
}
function schedule() {
  clearTimeout(timer);
  timer = setTimeout(async () => { try { await load(); if (me) draw(); } catch { /* keep the last known room */ } if (me) schedule(); }, document.hidden ? 9000 : 2500);
}
async function load() {
  const sent = Date.now();
  let j;
  try { j = await db('group_state', mine()); } catch (e) { if (e.message === 'room_closed') return closed(); throw e; }
  const took = Date.now() - sent;
  if (took < trip) { trip = took; clock = Date.parse(j.now) - (sent + took / 2); }
  state = j;
  const age = j.spin ? Date.now() + clock - Date.parse(j.spin.starts_at) : 0;
  if (j.spin && j.spin.id !== shown) {
    const first = shown === null && age > END;
    shown = j.spin.id;
    if (!first) spin(j.spin);
  } else if (shown === null) shown = '';
}
async function change(name, more) { await db(name, mine(more)); await load(); if (me) draw(); }
const region = () => state.region;
const money = n => {
  try { const c = state.games.find(g => g.price?.currency)?.price.currency || 'USD'; return new Intl.NumberFormat(undefined, {style: 'currency', currency: c}).format(n); }
  catch { return (SYMBOL[region()] || '$') + n.toFixed(2); }
};

function toServer(l) {
  return {p_gpu: setup.gpu[l.gpu] ?? null, p_cpu: setup.cpu[l.cpu] ?? null, p_ram: l.ram || null,
    p_max_price: l.region === region() ? l.price ?? null : null, p_tags: l.tags || [], p_owned: l.owned || null};
}
function limitsForm() {
  const l = store.get('limits') || {};
  const nice = s => s.replace(/\b(gtx|rtx|rx|gt|gts|mx|hd|uhd|xt|xtx|amd|r[579])\b/g, m => m.toUpperCase()).replace(/\b[a-z]/g, m => m.toUpperCase());
  const part = (key, label, hint) => {
    const names = Object.keys(setup[key]), list = el('datalist', {id: key + 'List'}, names.map(n => el('option', {value: nice(n)})));
    const input = el('input', {id: key, placeholder: hint, autocomplete: 'off', value: l[key] ? nice(l[key]) : ''});
    input.setAttribute('list', key + 'List');
    return {input, node: el('div', null, el('label', {htmlFor: key}, label), input, list), read() {
      const t = input.value.trim().toLowerCase().replace(/\s+/g, ' ');
      if (!t) return null;
      const found = names.find(n => n === t) || names.filter(n => n.endsWith(t) || n.includes(t)).sort((a, b) => a.length - b.length)[0];
      if (!found) throw Error(label);
      input.value = nice(found);
      return found;
    }};
  };
  const gpu = part('gpu', 'Graphics card', 'e.g. GTX 1650'), cpu = part('cpu', 'Processor (optional)', 'e.g. Ryzen 5 5600');
  const ram = el('select', {id: 'ram'}, [['', 'Not set'], ...[4, 8, 12, 16, 24, 32, 64].map(n => [n, n + ' GB'])].map(([v, t]) => el('option', {value: v}, t)));
  ram.value = l.ram || '';
  const k = SCALE[region()] || 1, sym = SYMBOL[region()] || '$';
  const price = el('select', {id: 'price'}, [['', 'No limit'], [0, 'Free games only'], ...[5, 10, 15, 20, 30, 40].map(n => [n * k, 'Up to ' + sym + (n * k).toLocaleString()])]
    .map(([v, t]) => el('option', {value: v}, t)));
  price.value = l.region === region() && l.price != null ? l.price : '';
  const tags = new Set(l.tags || []);
  const chips = el('.chips', null, GENRES.map(g => el('button.chip' + (tags.has(g) ? '.on' : ''), {type: 'button', ariaPressed: String(tags.has(g)), onclick(e) {
    tags.has(g) ? tags.delete(g) : tags.add(g);
    e.target.classList.toggle('on', tags.has(g)); e.target.ariaPressed = String(tags.has(g));
  }}, g)));
  let owned = l.owned || null;
  const steam = el('input', {id: 'steam', placeholder: 'Profile link, name or friend code', autocomplete: 'off', value: l.profile || ''});
  const steamSay = el('p.small', {role: 'status'}, owned ? `${owned.length} games added.` : 'Optional. Your profile and "Game details" must be public. No password.');
  const add = el('button', {type: 'button', onclick: () => {
    if (!steam.value.trim()) { owned = null; steamSay.textContent = 'No library.'; return; }
    steamSay.textContent = 'Asking Steam…';
    run(add, steamSay, async () => {
      const j = await ask(API + '/web/library?profile=' + encodeURIComponent(steam.value.trim()));
      owned = j.owned; steamSay.textContent = `${j.name}: ${owned.length} games added. Press Save.`; hit('library');
    });
  }}, 'Add my games');
  const err = el('p.err', {role: 'alert'}), save = el('button.main.wide', {type: 'submit'}, 'Save my limits');
  return el('form', {onsubmit(e) {
    e.preventDefault();
    let next;
    try { next = {gpu: gpu.read(), cpu: cpu.read(), ram: +ram.value || null, price: price.value === '' ? null : +price.value, region: region(), tags: [...tags], profile: steam.value.trim(), owned}; }
    catch (x) { err.textContent = x.message + ': pick one from the list.'; return; }
    run(save, err, async () => {
      store.set('limits', next);
      await change('group_set_me', toServer(next));
      document.getElementById('limits').open = false;
    });
  }}, el('p.dim', null, 'The weakest PC and the lowest budget count. Others don\'t see your values.'),
    el('.two', null, gpu.node, cpu.node, el('div', null, el('label', {htmlFor: 'ram'}, 'Memory'), ram), el('div', null, el('label', {htmlFor: 'price'}, 'Highest price'), price)),
    el('label', null, 'Genres I like'), chips, el('label', {htmlFor: 'steam'}, 'My Steam library'), el('.row', null, steam, add), steamSay, save, err);
}

function skeleton() {
  const link = location.origin + '/r/' + me.code;
  const invite = el('button.hot', {async onclick() {
    hit('invited');
    const text = 'What can we all play? Add your PC and budget, then we spin: ';
    if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({text, url: link}); } catch { /* cancelled */ } return; }
    try { await navigator.clipboard.writeText(link); invite.textContent = 'Link copied'; } catch { prompt('Copy this link', link); }
    setTimeout(() => invite.textContent = 'Copy invite link', 2500);
  }}, 'Copy invite link');
  const find = el('input', {placeholder: 'Search a game to add', ariaLabel: 'Search a game to add', autocomplete: 'off'}), found = el('.found');
  let wait = 0, asked = 0;
  find.oninput = () => {
    clearTimeout(wait);
    const q = find.value.trim(), no = ++asked;
    if (q.length < 2) return found.replaceChildren();
    wait = setTimeout(async () => {
      try {
        const j = await ask(API + '/web/find?q=' + encodeURIComponent(q));
        if (no === asked) put(found, ...j.games.map(g => el('button', {onclick(e) {
          run(e.target, null, async () => { await change('group_add', {p_games: [g.id]}); found.replaceChildren(); find.value = ''; });
        }}, g.name)));
      } catch { /* the next letter asks again */ }
    }, 350);
  };
  const fill = el('button.main', {onclick: () => run(fill, null, async () => {
    alertLine('');
    const j = await ask(API + '/web/suggest', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(me)});
    if (!j.ids.length) return alertLine('No game fits everyone. Loosen a limit.');
    await change('group_add', {p_games: j.ids});
  })}, 'Fill for us');
  put(main, 
    el('.row.sp', null, el('div', null, el('.small', null, 'Room code'), el('.big', null, me.code)), invite),
    el('.chips', {id: 'members', style: 'margin:16px 0'}),
    el('details.card', {id: 'limits', open: !store.get('limits')}, el('summary', null, el('b', null, 'My limits: PC, budget, Steam library')), limitsForm()),
    el('.card', null, el('.row.sp', null, el('h2', null, 'The bag'), fill), el('.chips', {id: 'modes', style: 'margin:10px 0'}),
      find, found, el('p.err', {id: 'roomErr', role: 'alert'}), el('.games', {id: 'games'})),
    el('.bar', {id: 'bar'}));
  put(document.getElementById('topRight'), el('button', {async onclick() {
    if (!confirm('Leave the room?')) return;
    const bye = mine(); clearTimeout(timer); me = null; store.set('room', null);
    try { await db('group_leave', bye); } catch { /* deleted a day later anyway */ }
    location.href = '/play';
  }}, 'Leave'));
}

function draw() {
  const key = JSON.stringify({...state, now: 0, needs: 0});
  if (key === drawn || !document.getElementById('bar')) return;
  drawn = key;
  const {members, games} = state, isHost = state.me === state.host, self = members.find(m => m.id === state.me);
  put(document.getElementById('members'), ...members.map(m => el('span.chip' + (m.ready ? '.ready' : '') + (m.here ? '' : '.away'), null,
    m.name + (m.id === state.me ? ' (you)' : '') + (m.has_pc ? ' · PC' : '') + (m.has_library ? ' · library' : '') + (m.ready ? ' ✓' : ''))),
    members.length < 2 && el('span.dim', null, 'Send the link, nobody else is here yet.'));
  const set = more => e => run(e.target, null, () => change('group_set_room', {p_mode: state.mode, p_common_only: state.common_only, ...more}));
  put(document.getElementById('modes'), ...MODES.map(([id, text]) => el('button.chip' + (state.mode === id ? '.on' : ''), {ariaPressed: String(state.mode === id), onclick: set({p_mode: id})}, text)),
    el('button.chip' + (state.common_only ? '.on' : ''), {ariaPressed: String(state.common_only), onclick: set({p_common_only: !state.common_only})}, 'Only games we all own'));
  const libraries = members.filter(m => m.has_library).length;
  put(document.getElementById('games'), ...games.map(g => el('.game' + (g.vetoes ? '.out' : ''), null,
    g.image_url && el('img', {src: g.image_url, alt: '', loading: 'lazy'}),
    el('div', null, el('b', null, g.name), el('span.small', null, [g.price?.price, libraries && `${g.owners} of ${members.length} own it`, g.vetoes && 'Vetoed'].filter(Boolean).join(' · '))),
    el('.row', null, el('button', {ariaPressed: String(g.my_veto), onclick: e => run(e.target, null, () => change('group_veto', {p_game: g.id, p_on: !g.my_veto}))}, g.my_veto ? 'Undo veto' : 'Veto'),
      (g.mine || isHost) && el('button', {onclick: e => run(e.target, null, () => change('group_remove', {p_game: g.id}))}, 'Remove')))),
    !games.length && el('p.dim', null, 'Empty. Press "Fill for us" and GameSeek adds games that fit all of you.'));
  const playable = games.filter(g => !g.vetoes).length, ready = members.filter(m => m.ready).length;
  const readyBtn = el('button.main', {disabled: playable < 2, onclick: e => { unlock(); run(e.target, null, () => change('group_ready', {p_ready: !self.ready, p_force: false})); }},
    playable < 2 ? 'Add at least 2 games' : members.length < 2 ? 'Spin the wheel' : self.ready ? `Waiting: ${ready} of ${members.length} ready` : `I'm ready (${ready} of ${members.length})`);
  put(document.getElementById('bar'), readyBtn,
    isHost && members.length > 1 && playable > 1 && el('button', {onclick: e => { unlock(); run(e.target, null, () => change('group_ready', {p_ready: true, p_force: true})); }}, 'Spin now'));
}

// ── Wheel ────────────────────────────────────────────────────────────────────

/** Browsers allow sound only after a press, so the file is opened on one. */
function unlock() {
  if (sound) return;
  sound = new Audio('/rooms/wheel.mp3');
  sound.muted = true;
  sound.play().then(() => { if (sound.muted) sound.pause(); }).catch(() => {});
}
function pegs(ms) {
  const end = TICKS.length - 1 + .45;
  if (ms <= 0) return -.4;
  if (ms >= END) return end;
  const i = TICKS.findIndex(t => t > ms);
  if (i === 0) return -.4 + .4 * ms / TICKS[0];
  if (i > 0) return i - 1 + (ms - TICKS[i - 1]) / (TICKS[i] - TICKS[i - 1]);
  const t = (ms - 5140) / (END - 5140);
  return TICKS.length - 1 + .45 * (1 - (1 - t) ** 2);
}
function spin(s) {
  const games = s.items.map(id => state.games.find(g => g.id === id) || {id, name: '?'}), n = games.length;
  const win = s.items.indexOf(s.winner), rest = -(win + s.offset) * 2 * Math.PI / n, all = TICKS.length - 1 + .45, start = Date.parse(s.starts_at);
  const canvas = el('canvas', {width: 860, height: 900}), status = el('h2', null, 'Get ready…'), c = canvas.getContext('2d');
  put(dialog, status, canvas);
  if (!dialog.open) dialog.showModal();
  let played = false;
  const phase = (((all * PEG - rest) % PEG) + PEG) % PEG;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const frame = () => {
    if (!dialog.open || shown !== s.id) return;
    const ms = Date.now() + clock - start;
    if (ms >= END + 500) return result(games[win]);
    if (ms >= 0 && !played) {
      played = true; status.textContent = 'Spinning…';
      if (sound && ms < 1500) { sound.muted = false; sound.currentTime = ms / 1000; sound.play().catch(() => {}); }
    }
    if (ms < 0) status.textContent = 'Spinning in ' + Math.ceil(-ms / 1000);
    const a = calm && ms < END ? 0 : rest - (all - pegs(ms)) * PEG;
    c.clearRect(0, 0, 860, 900); c.save(); c.translate(430, 470); c.rotate(a);
    for (let i = 0; i < n; i++) {
      const from = i * 2 * Math.PI / n - Math.PI / 2, to = from + 2 * Math.PI / n;
      c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 400, from, to); c.closePath();
      c.fillStyle = COLORS[i === n - 1 && n % COLORS.length === 1 ? 3 : i % COLORS.length]; c.fill();
      c.strokeStyle = '#12122a'; c.lineWidth = 5; c.stroke();
      c.save(); c.rotate((from + to) / 2); c.fillStyle = '#fff'; c.textAlign = 'right'; c.textBaseline = 'middle';
      c.font = `700 ${n > 14 ? 22 : 30}px system-ui,sans-serif`;
      let t = games[i].name; while (c.measureText(t).width > 270 && t.length > 4) t = t.slice(0, -2).trimEnd() + '…';
      c.fillText(t, 375, 0); c.restore();
    }
    for (let i = 0; i < 16; i++) { const p = i * PEG + phase - Math.PI / 2; c.beginPath(); c.arc(Math.cos(p) * 400, Math.sin(p) * 400, 9, 0, 7); c.fillStyle = '#fff'; c.fill(); }
    c.beginPath(); c.arc(0, 0, 60, 0, 7); c.fillStyle = '#12122a'; c.fill(); c.restore();
    c.beginPath(); c.moveTo(400, 22); c.lineTo(460, 22); c.lineTo(430, 100); c.closePath(); c.fillStyle = '#fff'; c.fill();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  hit('spin');
}
function result(g) {
  const people = state.members.length, need = Math.max(0, people - (g.owners || 0)), price = g.price?.numeric;
  const allKnown = state.members.every(m => m.has_library);
  const cost = price == null ? null : price === 0 ? 'Free to play' : !need ? 'You all own it already.' : allKnown
    ? `${money(price * need)} in total, ${need} of you need to buy it.` : `At most ${money(price * need)} for the group.`;
  put(dialog, el('p.dim', null, 'Tonight you play'), g.image_url && el('img.art', {src: g.image_url, alt: ''}), el('h2', {style: 'font-size:30px;margin:14px 0 4px'}, g.name),
    cost && el('p.dim', null, cost),
    el('.row', {style: 'justify-content:center'}, g.app_id && el('a.btn.main', {href: 'https://store.steampowered.com/app/' + g.app_id, target: '_blank', rel: 'noopener'}, 'Open on Steam'),
      el('button', {onclick: () => dialog.close()}, 'Back to the room')),
    el('p.small', {style: 'margin-top:20px'}, 'Need a new game next week? ', playLink('Get GameSeek for Android')));
}
function playLink(text) {
  return el('a', {href: playUrl(), target: '_blank', rel: 'noopener', onclick: () => hit('play_click')}, text);
}
const playUrl = () => PLAY + '&referrer=' + encodeURIComponent('utm_source=' + (source || 'web') + '&utm_medium=room');

// ── Start ────────────────────────────────────────────────────────────────────

for (const a of document.querySelectorAll('[data-play]')) { a.href = playUrl(); a.target = '_blank'; a.rel = 'noopener'; a.addEventListener('click', () => hit('play_click')); }
document.addEventListener('visibilitychange', () => { if (!document.hidden && me && state) schedule(); });
// The home page has already counted a visitor who comes from there.
if (!sessionStorage.getItem('counted')) { sessionStorage.setItem('counted', '1'); hit('visit'); }
const saved = store.get('room');
if (saved && urlCode === saved.code) { me = saved; openRoom(false); } else home();
