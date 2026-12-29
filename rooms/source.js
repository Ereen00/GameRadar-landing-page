'use strict';
// Counts visits and Google Play presses per day, without a visitor id, and tells
// Google Play which link (?s=yt, ?s=c_name) the visitor came through.
(() => {
  const hit = event => fetch('https://web-production-a21c5.up.railway.app/web/hit', {method: 'POST', keepalive: true,
    headers: {'Content-Type': 'application/json'}, body: JSON.stringify({event, source})}).catch(() => {});
  const asked = (new URLSearchParams(location.search).get('s') || '').toLowerCase();
  let source = asked;
  try { // the room page keeps the creator under the same key
    if (/^c_[a-z0-9]{2,10}$/.test(asked)) localStorage.setItem('creator', JSON.stringify(asked));
    source = asked || JSON.parse(localStorage.getItem('creator')) || '';
  } catch { /* private window */ }
  for (const a of document.querySelectorAll('[data-play]')) {
    a.href += '&referrer=' + encodeURIComponent('utm_source=' + (source || 'web') + '&utm_medium=room');
    a.addEventListener('click', () => hit('play_click'));
  }
  if (asked) for (const a of document.querySelectorAll('a[href="/play"]')) a.href = '/play?s=' + encodeURIComponent(asked);
  try { if (sessionStorage.getItem('counted')) return; sessionStorage.setItem('counted', '1'); } catch { /* count it */ }
  hit('visit');
})();
