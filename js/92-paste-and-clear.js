/* js/92-paste-and-clear.js
   Botón X del buscador y pantalla de pegar letra. */
'use strict';

/* ---------- botón X del buscador ---------- */
const syncClear = () => { $('#qclear').hidden = !$('#q').value; };
$('#q').addEventListener('input', syncClear);
$('#qclear').addEventListener('click', () => { $('#q').value = ''; syncClear(); $('#q').focus(); });

/* ---------- pegar letra ---------- */
function setLinks() {
  const q = ($('#pt').value + ' ' + $('#pa').value).trim();
  $('#lk1').href = gq(q, 'site:uta-net.com');
  $('#lk2').href = gq(q, 'site:j-lyric.net');
  $('#lk3').href = gq(q, '歌詞');
}
function openPaste() {
  if (!$('#pt').value && lastQuery) $('#pt').value = lastQuery;
  setLinks();
  $('#pmsg').hidden = true;
  $('#v-paste').hidden = false;
}
$('#paste').addEventListener('click', openPaste);
$('#pt').addEventListener('input', setLinks);
$('#pa').addEventListener('input', setLinks);
$('#clip').addEventListener('click', async () => {
  const msg = $('#pmsg');
  try {
    const t = await navigator.clipboard.readText();
    if (!t.trim()) { msg.textContent = tr('clip_empty'); msg.hidden = false; return; }
    $('#px').value = t; msg.hidden = true;
  } catch {
    msg.textContent = tr('clip_fail'); msg.hidden = false;
  }
});
$('#pcancel').addEventListener('click', () => { $('#v-paste').hidden = true; });
$('#pform').addEventListener('submit', e => {
  e.preventDefault();
  const text = $('#px').value.replace(/\r/g, '').trim();
  if (!text) return;
  const s = { id: 'm' + Date.now(), title: $('#pt').value.trim() || tr('no_title'), artist: $('#pa').value.trim() || tr('pasted_artist'), album: '', plain: text, synced: '' };
  $('#v-paste').hidden = true;
  $('#pt').value = $('#pa').value = $('#px').value = '';
  openSong(s);
});
