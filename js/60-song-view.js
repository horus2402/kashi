/* js/60-song-view.js
   Pantalla de canción: abrir, cerrar, furigana y letra. */
'use strict';

/* ---------- vista de canción ---------- */
let lines = [], synced = false;
const lyricsEl = $('#lyrics');
function applyPrefs() {
  document.documentElement.style.setProperty('--fs', prefs.fs + 'px');
  document.documentElement.style.setProperty('--lh', prefs.lh);
  lyricsEl.classList.toggle('nofuri', !prefs.furi);
  $('#furi').setAttribute('aria-pressed', prefs.furi);
}
function renderLyrics() {
  const status = '<div id="fstat"></div><pre id="fdiag" hidden></pre>';
  lyricsEl.innerHTML = status + lines.map((l, i) =>
    l.text ? `<p class="ln" data-i="${i}">${lineHtml(l.text)}</p>` : `<p class="ln gap" data-i="${i}"></p>`).join('');
  K.idx = -1;
  setStatus(statusText);
  updateDiag();
  if (K.on) setNow(pos());
}
function openSong(s) {
  spKStop();
  song = s;
  histAdd(s);
  statusText = '';
  closeWord();
  synced = !!s.synced;
  lines = synced ? parseLrc(s.synced) : s.plain.split(/\r?\n/).map(t => ({ t: null, text: t.trim() }));
  $('#st').textContent = s.title;
  $('#sa').textContent = s.artist;
  $('#v-song').hidden = false;
  history.pushState({ song: 1 }, '');
  K.on = false; kReset();
  $('#kmode').setAttribute('aria-pressed', 'false');
  $('#kmode').disabled = !synced;
  $('#kbar').hidden = true;
  lyricsEl.classList.remove('karaoke');
  applyPrefs(); paintFav(); renderLyrics();
  lyricsEl.scrollTop = 0;
  const note = synced ? '' : tr('no_sync_note');
  if (s.tok) for (const k in s.tok) if (Array.isArray(s.tok[k])) tokCache.set(k, s.tok[k]);
  const missing = [...new Set(lines.map(l => l.text).filter(t => t && !tokCache.has(t)))];
  renderLyrics();
  if (!missing.length) { setStatus(note); return; }
  setStatus(tr('prep_furi') + ' ' + note);
  computeFuri(missing).then(out => {
    if (song !== s) return;
    if (!out) { setStatus(tr('furi_fail') + ' ' + note); return; }
    for (const k in out) if (Array.isArray(out[k])) tokCache.set(k, out[k]);
    const f = favs.find(x => x.id === s.id);
    if (f) { f.tok = tokMap(); delete f.furi; save('kashi.favs', favs); }
    const keep = lyricsEl.scrollTop;
    renderLyrics(); lyricsEl.scrollTop = keep;
    setStatus(note);
  });
}
function closeSong() {
  spKStop(); kPause(); if (K.on) kSave(); K.on = false; closeWord(); $('#v-song').hidden = true; song = null;
}
$('#back').addEventListener('click', () => history.back());
window.addEventListener('popstate', () => { if (!$('#v-song').hidden) closeSong(); });

$('#furi').addEventListener('click', () => { prefs.furi = !prefs.furi; savePrefs(); applyPrefs(); });
$('#bigger').addEventListener('click', () => { prefs.fs = Math.min(40, prefs.fs + 2); savePrefs(); applyPrefs(); });
$('#smaller').addEventListener('click', () => { prefs.fs = Math.max(14, prefs.fs - 2); savePrefs(); applyPrefs(); });
