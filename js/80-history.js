/* js/80-history.js
   Historial de las últimas 30 canciones. */
'use strict';

/* ---------- historial ---------- */
let hist = load('kashi.hist', []);
function histAdd(sg) {
  // se guarda sin el furigana calculado (ocupa mucho); sí se guardan las correcciones
  const e = { id: sg.id, title: sg.title, artist: sg.artist, album: sg.album || '', duration: sg.duration || 0, plain: sg.plain || '', synced: sg.synced || '', at: Date.now() };
  if (sg.fixes && Object.keys(sg.fixes).length) e.fixes = { ...sg.fixes };
  hist = [e, ...hist.filter(x => x.id !== sg.id)].slice(0, 30);
  save('kashi.hist', hist);
}
function histWhen(at) {
  try { return new Date(at).toLocaleString(prefs.lang === 'en' ? 'en-US' : 'es-MX', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch { return ''; }
}
function renderHist() {
  const box = $('#histlist');
  box.innerHTML = hist.length
    ? hist.map((x, i) => '<button class="card" data-h="' + i + '"><b>' + esc(x.title) + (x.synced ? '<i>karaoke</i>' : '') + '</b><span>' + esc(x.artist) + ' · ' + esc(histWhen(x.at)) + '</span></button>').join('') +
      '<button class="pill wide" type="button" id="histclear" style="margin-top:8px">' + tr('hist_clear') + '</button>'
    : '<p class="msg">' + tr('no_hist') + '</p>';
}
$('#histlist').addEventListener('click', e => {
  if (e.target.closest('#histclear')) { hist = []; save('kashi.hist', hist); renderHist(); return; }
  const b = e.target.closest('[data-h]'); if (!b) return;
  const x = hist[+b.dataset.h]; if (!x) return;
  openSong({ ...(favs.find(f => f.id === x.id) || x) });   // si es favorita, se abre la versión guardada (con furigana)
});
