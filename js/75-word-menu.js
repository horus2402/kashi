/* js/75-word-menu.js
   Menú de palabra: cambiar furigana y significado (Jotoba). */
'use strict';

/* ---------- menú de palabra: cambiar furigana y significado ---------- */
const wsheet = $('#wsheet');
let wsel = null;
function placeSheet() {
  const vv = window.visualViewport;
  wsheet.style.bottom = vv ? Math.max(0, innerHeight - vv.height - vv.offsetTop) + 'px' : '0px';
}
if (window.visualViewport) { visualViewport.addEventListener('resize', placeSheet); visualViewport.addEventListener('scroll', placeSheet); }
function openWord(el) {
  closeWord();
  wsel = el; el.classList.add('sel');
  $('#wword').textContent = el.dataset.s;
  $('#wread').textContent = el.dataset.r;
  $('#wedit').hidden = !kanjiRe.test(el.dataset.s);
  $('#wbody').innerHTML = '';
  wsheet.hidden = false; placeSheet();
  const lr = lyricsEl.getBoundingClientRect(), er = el.getBoundingClientRect();
  lyricsEl.scrollBy({ top: er.top - lr.top - 80, behavior: 'smooth' });
}
function closeWord() {
  if (wsel) { wsel.classList.remove('sel'); wsel = null; }
  wsheet.hidden = true; $('#wbody').innerHTML = '';
}
function persistFixes() {
  const f = favs.find(x => x.id === song.id);
  if (f) { if (song.fixes) f.fixes = song.fixes; else delete f.fixes; save('kashi.favs', favs); }
  const hh = hist.find(x => x.id === song.id);
  if (hh) { if (song.fixes) hh.fixes = { ...song.fixes }; else delete hh.fixes; save('kashi.hist', hist); }
}
function rerender() { const keep = lyricsEl.scrollTop; closeWord(); renderLyrics(); lyricsEl.scrollTop = keep; }
$('#wclose').addEventListener('click', closeWord);
$('#wedit').addEventListener('click', () => {
  const surf = wsel.dataset.s, cur = wsel.dataset.r;
  $('#wbody').innerHTML = '<input id="winput" autocomplete="off" autocapitalize="off" spellcheck="false" lang="ja" placeholder="' + tr('ph_reading') + '">' +
    '<div class="row2"><button id="wsave" class="pill go" type="button">' + tr('save') + '</button><button id="wauto" class="pill" type="button">' + tr('auto') + '</button></div>' +
    '<p id="wmsg" class="hint">' + tr('w_hint') + '</p>';
  $('#winput').value = cur; $('#winput').focus();
  $('#wsave').addEventListener('click', () => {
    const v = toHira($('#winput').value.trim().replace(/\s+/g, ''));
    if (!/^[\u3040-\u309f\u30fc]+$/.test(v)) { $('#wmsg').textContent = tr('w_kana_only'); return; }
    song.fixes = song.fixes || {}; song.fixes[surf] = v;
    persistFixes(); rerender();
  });
  $('#wauto').addEventListener('click', () => {
    if (song.fixes) { delete song.fixes[surf]; if (!Object.keys(song.fixes).length) delete song.fixes; }
    persistFixes(); rerender();
  });
});
$('#wmean').addEventListener('click', async () => {
  const mine = wsel, base = mine.dataset.b;
  const link = '<a class="pill" style="display:inline-block;margin-top:4px" target="_blank" rel="noopener" href="https://jisho.org/search/' + encodeURIComponent(base) + '">' + tr('open_jisho') + '</a>';
  $('#wbody').innerHTML = '<p>' + esc(tr('searching_word', { w: base })) + '</p>';
  const gl = g => typeof g === 'string' ? g : ((g && (g.gloss || g.text)) || '');
  try {
    const ac = new AbortController(), timer = setTimeout(() => ac.abort(), 8000);
    const r = await fetch('https://jotoba.de/api/search/words', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ac.signal,
      body: JSON.stringify({ query: base, query_str: base, language: 'English', no_english: false })
    });
    clearTimeout(timer);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const data = await r.json();
    if (wsel !== mine) return;
    const html = (data.words || []).slice(0, 3).map(w => {
      const rd = w.reading || {};
      const head = rd.kanji || rd.kana || base, kana = rd.kanji && rd.kana ? rd.kana : '';
      const senses = (w.senses || []).slice(0, 4).map(se => (se.glosses || []).slice(0, 4).map(gl).filter(Boolean).join('; ')).filter(Boolean);
      if (!senses.length) return '';
      return '<div class="def"><b>' + esc(head) + '</b> <span class="k">' + esc(kana) + '</span><ol>' + senses.map(x => '<li>' + esc(x) + '</li>').join('') + '</ol></div>';
    }).join('');
    $('#wbody').innerHTML = (html || '<p>' + tr('not_found_word') + '</p>') + link;
  } catch (err) {
    if (wsel !== mine) return;
    $('#wbody').innerHTML = '<p>' + tr('dict_fail') + '</p>' + link;
  }
});
