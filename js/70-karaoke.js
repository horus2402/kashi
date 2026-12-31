/* js/70-karaoke.js
   Modo karaoke: cronómetro, play/pausa, reinicio, ajuste de tiempo y posición recordada. */
'use strict';

/* ---------- modo karaoke (cronómetro) ---------- */
const ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 4.5v15L19.5 12z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
const ICON_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="4.5" width="4.2" height="15" rx="1.4" fill="currentColor"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1.4" fill="currentColor"/></svg>';
const K = { on: false, run: false, done: false, p0: -3.5, t0: 0, off: 0, raf: 0, idx: -1 };
// Fin de la canción: la duración que reporta LRCLIB, si es creíble; si no, 20 s después de la última línea
function endTime() {
  const lastT = lines.length ? lines[lines.length - 1].t : 0;
  const d = song && Number(song.duration);
  return d && d > lastT ? d : lastT + 20;
}
const pos = () => spActive() ? SPS.progress + (SPS.playing ? (Date.now() - SPS.at) / 1000 : 0) + K.off : (K.run ? K.p0 + (performance.now() - K.t0) / 1000 : K.p0) + K.off;
const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
function setClock(p) { $('#clock').textContent = K.done ? 'Fin' : (p < 0 ? String(Math.ceil(-p)) : fmt(p)); }
function setNow(p) {
  let idx = -1;
  for (let i = 0; i < lines.length; i++) { if (lines[i].t <= p) idx = i; else break; }
  if (idx === K.idx) return;
  const old = lyricsEl.querySelector('.ln.now'); if (old) old.classList.remove('now');
  K.idx = idx;
  const el = idx >= 0 ? lyricsEl.querySelector(`.ln[data-i="${idx}"]`) : null;
  if (el && !el.classList.contains('gap')) {
    el.classList.add('now');
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
}
function finish() { kPause(); K.done = true; K.p0 = endTime() - K.off; setClock(0); }
function tick() { const p = pos(); if (K.run && !spActive() && p >= endTime()) { finish(); return; } setClock(p); setNow(p); if (K.run) K.raf = requestAnimationFrame(tick); }
let wl = null;
async function lock() { try { wl = await navigator.wakeLock.request('screen'); } catch {} }
function unlock() { try { wl && wl.release(); } catch {} wl = null; }
document.addEventListener('visibilitychange', () => { if (K.run && document.visibilityState === 'visible') lock(); });
function kPlay() { if (spActive()) return;   // con Spotify, el play se da en Spotify
  if (K.done) kReset(); K.t0 = performance.now(); K.run = true; $('#play').innerHTML = ICON_PAUSE; $('#play').setAttribute('aria-label', tr('pause')); lock(); tick(); }
function kPause() {
  if (K.run) { K.p0 = K.p0 + (performance.now() - K.t0) / 1000; K.run = false; }
  cancelAnimationFrame(K.raf); unlock();
  $('#play').innerHTML = ICON_PLAY; $('#play').setAttribute('aria-label', tr('play'));
}
const kSaved = {};   // dónde se quedó el karaoke en cada canción (mientras la app esté abierta)
function kSave() { if (!song) return; if (K.done || K.p0 <= -3.4) delete kSaved[song.id]; else kSaved[song.id] = K.p0; }
function kRestore(v) { kPause(); K.done = false; K.p0 = v; K.idx = -1; setClock(pos()); }
function kReset() { kPause(); K.done = false; K.p0 = -3.5; K.idx = -1; setClock(-3.5); const o = lyricsEl.querySelector('.ln.now'); if (o) o.classList.remove('now'); lyricsEl.scrollTop = 0; }
function setOff(v) { K.off = Math.round(v * 10) / 10; if (spActive() && song) { spOffs[song.id] = K.off; save('kashi.spoff', spOffs); } $('#off').textContent = (K.off > 0 ? '+' : '') + K.off.toFixed(1) + ' s'; if (K.on) tick(); }

$('#kmode').addEventListener('click', () => {
  if (!synced) return;
  K.on = !K.on;
  closeWord();
  $('#kmode').setAttribute('aria-pressed', K.on);
  $('#kbar').hidden = !K.on;
  lyricsEl.classList.toggle('karaoke', K.on);
  if (K.on) { if (song && kSaved[song.id] != null) kRestore(kSaved[song.id]); else kReset(); setOff(K.off); spKStart(); }
  else { spKStop(); kPause(); kSave(); const o = lyricsEl.querySelector('.ln.now'); if (o) o.classList.remove('now'); }
});
$('#restart').addEventListener('click', () => { kReset(); kSave(); });
$('#play').addEventListener('click', () => (K.run ? kPause() : kPlay()));
$('#early').addEventListener('click', () => setOff(K.off + 0.5));
$('#late').addEventListener('click', () => setOff(K.off - 0.5));
lyricsEl.addEventListener('click', e => {
  if (String(window.getSelection && window.getSelection()).length) return;
  if (!K.on) {
    const w = e.target.closest('.w');
    if (w) { if (w === wsel) closeWord(); else openWord(w); } else closeWord();
    return;
  }
  if (spActive()) return;   // con Spotify no se puede saltar desde aquí
  const el = e.target.closest('.ln'); if (!el) return;
  const l = lines[+el.dataset.i]; if (!l) return;
  K.done = false; K.p0 = l.t - K.off; K.t0 = performance.now(); K.idx = -1;
  if (!K.run) tick(); else setNow(pos());
});
