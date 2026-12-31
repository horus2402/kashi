/* js/90-settings.js
   Pantalla de Ajustes y sus submenús. */
'use strict';

/* ---------- ajustes ---------- */
let setPage = 'root';
const seg = (key, opts, cur) => '<div class="seg" data-seg="' + key + '">' +
  opts.map(([v, l]) => '<button type="button" data-v="' + v + '" aria-pressed="' + (v === cur) + '">' + esc(l) + '</button>').join('') + '</div>';
function renderSettings() {
  $('#setback').hidden = setPage === 'root';
  $('#settitle').textContent = setPage === 'colors' ? tr('colors') : setPage === 'lyrics' ? tr('lyrics_style') : setPage === 'spotify' ? 'Spotify' : setPage === 'backup' ? tr('bk_title') : tr('settings');
  let h = '';
  if (setPage === 'root') {
    h = '<div class="sgroup"><h2>' + tr('language') + '</h2><div class="srow">' + seg('lang', [['es', 'Español'], ['en', 'English']], prefs.lang) + '</div></div>' +
      '<div class="sgroup"><h2>' + tr('appearance') + '</h2>' +
      '<div class="srow col"><span>' + tr('theme') + '</span>' + seg('theme', [['auto', tr('theme_auto')], ['dark', tr('theme_dark')], ['light', tr('theme_light')]], prefs.theme) + '</div>' +
      '<button type="button" class="srow navrow" data-go="colors"><span>' + tr('colors') + '</span><span class="chev">›</span></button>' +
      '<button type="button" class="srow navrow" data-go="lyrics"><span>' + tr('lyrics_style') + '</span><span class="chev">›</span></button></div>' +
      '<div class="sgroup"><h2>Spotify</h2><button type="button" class="srow navrow" data-go="spotify"><span>Spotify</span><span class="chev">' + tr(spOn() ? 'sp_on' : 'sp_off') + ' ›</span></button></div>' +
      '<div class="sgroup"><h2>' + tr('bk_title') + '</h2><button type="button" class="srow navrow" data-go="backup"><span>' + tr('bk_title') + '</span><span class="chev">›</span></button></div>';
  } else if (setPage === 'colors') {
    const th = resolvedTheme(), cu = prefs.colors[th] || {};
    h = '<p class="shint">' + esc(tr('colors_for', { t: tr(th === 'dark' ? 'theme_dark' : 'theme_light').toLowerCase() })) + '</p><div class="sgroup">' +
      COLOR_KEYS.map(k => '<label class="srow"><span>' + tr('c_' + k) + '</span><input type="color" data-ck="' + k + '" value="' + (cu[k] || COLOR_DEFAULTS[th][k]) + '"></label>').join('') +
      '</div><button type="button" class="pill wide" id="creset">' + tr('reset_colors') + '</button>';
  } else if (setPage === 'backup') {
    h = '<p class="shint">' + esc(tr('bk_help')) + '</p><div class="sgroup">' +
      '<button type="button" class="srow navrow" id="bkexport"><span>' + tr('bk_export') + '</span><span class="chev">↑</span></button>' +
      '<button type="button" class="srow navrow" id="bkimport"><span>' + tr('bk_import') + '</span><span class="chev">↓</span></button></div>' +
      '<input type="file" id="bkfile" accept=".json,application/json" hidden>' +
      (bkPending ? '<div class="sgroup"><div class="srow col"><span>' + esc(tr('bk_summary', { f: bkPending.favs.length, h: bkPending.hist.length })) + '</span>' +
        '<div class="seg"><button type="button" id="bkmerge" aria-pressed="true">' + tr('bk_merge') + '</button><button type="button" id="bkreplace" aria-pressed="false">' + tr('bk_replace') + '</button><button type="button" id="bkcancel" aria-pressed="false">' + tr('bk_cancel') + '</button></div>' +
        '<span class="shint" style="margin:0">' + esc(tr('bk_hint')) + '</span></div></div>' : '') +
      '<p class="shint" id="bkmsg">' + esc(bkMsg) + '</p><p class="shint" id="bkstor"></p>';
  } else if (setPage === 'spotify') {
    const st = spLoad(), on = spOn();
    h = '<p class="shint">' + esc(tr('sp_help')) + '</p><div class="sgroup">' +
      '<div class="srow col"><span>' + tr('sp_clientid') + '</span><input class="sinput" id="spcid" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + esc(tr('sp_ph')) + '" value="' + esc(st.clientId || '') + '"></div>' +
      '<div class="srow col"><span>' + tr('sp_redirect') + '</span><input class="sinput" id="spred" type="text" readonly value="' + esc(spRedirect()) + '"><button type="button" class="pill" id="spcopy">' + tr('sp_copy') + '</button></div>' +
      '<div class="srow"><span>' + tr(on ? 'sp_on' : 'sp_off') + '</span>' + (on ? '<button type="button" class="pill" id="spdisc">' + tr('sp_disc') + '</button>' : '<button type="button" class="pill go" id="spconnect">' + tr('sp_connect') + '</button>') + '</div></div>' +
      '<p class="shint" id="spmsg">' + esc(spMsg) + '</p>' +
      (on ? '<div class="sgroup"><h2>' + tr('sp_now') + '</h2><div class="snow" id="spnow"></div></div>' : '');
  } else {
    h = '<div class="sample"><ruby>花<rt>はな</rt></ruby>は<ruby>咲<rt>さ</rt></ruby>く　<ruby>春<rt>はる</rt></ruby>の<ruby>風<rt>かぜ</rt></ruby></div><div class="sgroup">' +
      '<div class="srow col"><div class="rowline"><span>' + tr('size') + '</span><b id="fsval">' + prefs.fs + ' px</b></div><input type="range" data-rk="fs" min="14" max="40" step="1" value="' + prefs.fs + '"></div>' +
      '<div class="srow col"><div class="rowline"><span>' + tr('spacing') + '</span><b id="lhval">' + Number(prefs.lh).toFixed(2) + '</b></div><input type="range" data-rk="lh" min="1.6" max="3.2" step="0.05" value="' + prefs.lh + '"></div>' +
      '<div class="srow col"><span>' + tr('font') + '</span><select data-sel="font">' +
      FONTS.map(f => '<option value="' + esc(f.id) + '"' + (f.id === prefs.font ? ' selected' : '') + '>' + esc(f.label) + '</option>').join('') + '</select></div></div>';
  }
  $('#setbody').innerHTML = h;
  if (setPage === 'spotify') spStart(); else spStop();
  if (setPage === 'backup') bkStorInfo();
  spUi();
}
$('#setbody').addEventListener('click', e => {
  if (e.target.closest('#bkexport')) { bkExport(); return; }
  if (e.target.closest('#bkimport')) { $('#bkfile').click(); return; }
  if (e.target.closest('#bkmerge')) { bkApply('merge'); return; }
  if (e.target.closest('#bkreplace')) { bkApply('replace'); return; }
  if (e.target.closest('#bkcancel')) { bkPending = null; bkMsg = ''; renderSettings(); return; }
  if (e.target.closest('#spconnect')) { spLogin(); return; }
  if (e.target.closest('#spdisc')) { const st = spLoad(); spSave({ clientId: st.clientId }); spMsg = ''; renderSettings(); return; }
  if (e.target.closest('#spcopy')) { navigator.clipboard.writeText(spRedirect()).then(() => spSetMsg(tr('sp_copied'))).catch(() => {}); return; }
  const go = e.target.closest('[data-go]');
  if (go) { setPage = go.dataset.go; renderSettings(); $('#v-settings').scrollTop = 0; return; }
  const sb = e.target.closest('.seg button');
  if (sb) {
    const key = sb.parentNode.dataset.seg, v = sb.dataset.v;
    if (key === 'lang') { prefs.lang = v; savePrefs(); applyLang(); }
    else if (key === 'theme') { prefs.theme = v; savePrefs(); applyTheme(); renderSettings(); }
    return;
  }
  if (e.target.closest('#creset')) { prefs.colors[resolvedTheme()] = {}; savePrefs(); applyTheme(); renderSettings(); }
});
$('#setbody').addEventListener('input', e => {
  if (e.target.id === 'spcid') { const st = spLoad(); spSave({ ...st, clientId: e.target.value.trim() }); return; }
  const c = e.target.closest('[data-ck]');
  if (c) { const th = resolvedTheme(); prefs.colors[th] = prefs.colors[th] || {}; prefs.colors[th][c.dataset.ck] = c.value; applyTheme(); savePrefs(); return; }
  const r = e.target.closest('[data-rk]');
  if (r) {
    prefs[r.dataset.rk] = parseFloat(r.value); applyPrefs(); savePrefs();
    $('#fsval').textContent = prefs.fs + ' px'; $('#lhval').textContent = Number(prefs.lh).toFixed(2);
  }
});
$('#setbody').addEventListener('change', async e => {
  if (e.target.id === 'bkfile') {
    const file = e.target.files && e.target.files[0]; e.target.value = '';
    if (!file) return;
    const parsed = bkParse(await file.text());
    if (!parsed) { bkPending = null; bkMsg = tr('bk_bad'); } else { bkPending = parsed; bkMsg = ''; }
    renderSettings(); return;
  }
  const f = e.target.closest('[data-sel="font"]');
  if (f) { prefs.font = f.value; applyLyricFont(); savePrefs(); }
});
$('#setback').addEventListener('click', () => { setPage = 'root'; renderSettings(); });
spHandleRedirect();   // si Spotify nos devolvió aquí después de iniciar sesión
