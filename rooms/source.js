'use strict';
// Counts visits and Google Play presses per day, without a visitor id, and tells
// Google Play which link (?s=yt, ?s=c_name) the visitor came through. Also runs
// the small things every page shares: app bar, QR code, language hint, local times.
(() => {
  const root = document.documentElement, $ = (q, at = document) => [...at.querySelectorAll(q)];
  const hit = event => fetch('https://web-production-a21c5.up.railway.app/web/hit', {method: 'POST', keepalive: true,
    headers: {'Content-Type': 'application/json'}, body: JSON.stringify({event, source})}).catch(() => {});
  const keep = (box, k, v) => { try { if (v === undefined) return window[box].getItem(k); window[box].setItem(k, v); } catch { return null; } };

  // ── Where the visitor came from ──
  const given = (new URLSearchParams(location.search).get('s') || '').toLowerCase();
  const asked = /^[a-z0-9_]{1,24}$/.test(given) ? given : '';
  let creator = '';
  if (/^c_[a-z0-9]{2,10}$/.test(asked)) keep('localStorage', 'creator', JSON.stringify(asked)); // the room page uses the same key
  try { creator = JSON.parse(keep('localStorage', 'creator')) || ''; } catch { /* unreadable */ }
  if (asked) keep('sessionStorage', 's', asked); // survives a walk through our own pages
  const source = asked || keep('sessionStorage', 's') || creator;
  for (const a of $('[data-play]')) {
    const url = new URL(a.href);
    // The app counts only utm_medium=room, so that stays the same on every page.
    url.searchParams.delete('referrer');
    a.href = url.href + '&referrer=' + encodeURIComponent(`utm_source=${source || 'web'}&utm_medium=room&utm_campaign=${root.dataset.page || 'site'}`);
    if (matchMedia('(pointer:fine)').matches) { a.target = '_blank'; a.rel = 'noopener'; }
    a.addEventListener('click', () => hit('play_click'));
  }
  if (source) for (const a of $('a[href="/play"]')) a.href = '/play?s=' + encodeURIComponent(source);
  if (source) for (const i of $('img[data-qr]')) { i.onerror = () => { i.onerror = null; i.src = '/assets/qr/web.svg'; }; i.src = `/assets/qr/${source}.svg`; }

  // ── App bar: Android phones only, once the page's own button is out of sight ──
  const bar = document.getElementById('bar');
  if (bar && /Android/i.test(navigator.userAgent) && !(Date.now() - keep('localStorage', 'barClosed') < 7 * 864e5)) {
    let closed = false;
    const first = $('main [data-play]')[0];
    const show = () => {
      const r = first?.getBoundingClientRect(), seen = r && r.top < innerHeight && r.bottom > 0;
      bar.classList.toggle('on', !closed && scrollY > 320 && !seen);
    };
    addEventListener('scroll', show, {passive: true});
    bar.querySelector('button').onclick = () => { closed = true; keep('localStorage', 'barClosed', Date.now()); show(); };
  }

  // ── The same page in the visitor's language ──
  const mine = (navigator.language || '').slice(0, 2).toLowerCase();
  const other = mine !== root.lang && $(`link[rel=alternate][hreflang="${mine}"]`)[0];
  const hints = {en: 'This page is also available in English', tr: 'Bu sayfa Türkçe de var', de: 'Diese Seite gibt es auch auf Deutsch',
    es: 'Esta página también está en español', pt: 'Esta página também está em português', pl: 'Ta strona jest też po polsku', ru: 'Эта страница есть и на русском'};
  if (other && hints[mine] && !/[?&]lang=/.test(location.search)) {
    const a = document.createElement('a');
    a.className = 'hint'; a.lang = mine; a.href = new URL(other.href).pathname; a.textContent = hints[mine];
    document.body.prepend(a);
  }

  // ── Free games: end times in the visitor's own time, ended ones go ──
  const tidy = () => {
    for (const t of $('time[data-exact]')) t.textContent = new Date(t.dateTime).toLocaleString(root.lang, {day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit'});
    for (const g of $('[data-end]')) if (Date.parse(g.dataset.end) < Date.now()) g.remove();
  };
  tidy();
  const strip = document.getElementById('freeNow');
  if (strip) fetch('/api/free?format=json&lang=' + root.lang).then(r => r.ok ? r.json() : null).then(j => {
    if (!j?.games.length) return;
    strip.replaceChildren(...j.games.slice(0, 3).map(g => {
      const a = document.createElement('a'), i = new Image(460, 259), d = document.createElement('div'), b = document.createElement('b');
      a.href = strip.dataset.href; a.className = 'fg'; a.style.textDecoration = 'none'; a.style.color = 'inherit';
      i.src = g.image; i.alt = ''; i.loading = 'lazy'; b.textContent = g.title;
      d.append(b, document.createTextNode(g.store)); a.append(i, d);
      return a;
    }));
    strip.hidden = false;
  }).catch(() => {});

  if (keep('sessionStorage', 'counted')) return;
  keep('sessionStorage', 'counted', '1');
  hit('visit');
})();
