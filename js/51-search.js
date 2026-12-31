/* js/51-search.js
   Pantalla de búsqueda y resultados. */
'use strict';

/* ---------- búsqueda ---------- */
let found = [], lastQuery = '';
const gq = (q, extra) => 'https://www.google.com/search?q=' + encodeURIComponent((q + ' ' + extra).trim());
const linksHtml = q => '<div class="links">' +
  '<a class="pill" target="_blank" rel="noopener" href="' + gq(q, 'site:uta-net.com') + '">' + tr('lk_uta') + '</a>' +
  '<a class="pill" target="_blank" rel="noopener" href="' + gq(q, 'site:j-lyric.net') + '">' + tr('lk_jl') + '</a>' +
  '<a class="pill" target="_blank" rel="noopener" href="' + gq(q, '歌詞') + '">' + tr('lk_google') + '</a></div>';
const cardHtml = (s, i, attr) => `<button class="card" ${attr}="${i}"><b>${esc(s.title)}${s.synced ? '<i>karaoke</i>' : ''}</b><span>${esc(s.artist)}${s.album ? ' · ' + esc(s.album) : ''}</span></button>`;
$('#sf').addEventListener('submit', async e => {
  e.preventDefault();
  const q = $('#q').value.trim();
  if (!q) return;
  lastQuery = q;
  $('#q').blur();
  const box = $('#results');
  box.innerHTML = '<p class="msg">' + tr('searching') + '</p>';
  try {
    found = await searchSongs(q);
    box.innerHTML = found.length
      ? found.map((s, i) => cardHtml(s, i, 'data-i')).join('')
      : '<p class="msg">' + tr('no_results') + '</p>' + linksHtml(q) + '<button class="pill" type="button" data-act="paste">' + tr('paste_manual') + '</button>';
  } catch (err) {
    box.innerHTML = '<p class="msg">' + tr('net_fail') + '</p>';
  }
});
$('#results').addEventListener('click', e => {
  if (e.target.closest('[data-act="paste"]')) { openPaste(); return; }
  const b = e.target.closest('[data-i]'); if (b) openSong(found[+b.dataset.i]);
});
