/* js/85-spotify.js
   Spotify: inicio de sesión (PKCE), "suena ahora", sincronización con el karaoke, aviso de cambio de canción y botón "Lo que suena". */
'use strict';

/* ---------- Spotify (etapa 1: conectar y mostrar "suena ahora") ---------- */
const SP_KEY = 'kashi.spotify';
const spLoad = () => load(SP_KEY, {});
const spSave = o => save(SP_KEY, o);
const spRedirect = () => new URL('./', location.href).href;   // la dirección de Kashi con barra final
const SP_SCOPES = 'user-read-playback-state user-read-currently-playing';
const b64url = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const rnd = n => b64url(crypto.getRandomValues(new Uint8Array(n)));
const mmss = ms => { const t = Math.floor((ms || 0) / 1000); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
let spMsg = '', spTimer = 0;
const spOn = () => { const st = spLoad(); return !!(st.access || st.refresh); };
function spSetMsg(t) { spMsg = t; const el = $('#spmsg'); if (el) el.textContent = t; }
async function spLogin() {
  const st = spLoad(), cid = (st.clientId || '').trim();
  if (!cid) { spSetMsg(tr('sp_err_cid')); return; }
  const verifier = rnd(48), state = rnd(12);
  const challenge = b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
  spSave({ ...st, clientId: cid, verifier, state });
  const q = new URLSearchParams({ response_type: 'code', client_id: cid, scope: SP_SCOPES, redirect_uri: spRedirect(), code_challenge_method: 'S256', code_challenge: challenge, state });
  location.href = 'https://accounts.spotify.com/authorize?' + q;
}
async function spHandleRedirect() {
  const q = new URLSearchParams(location.search);
  if (!q.has('code') && !q.has('error')) return;
  const st = spLoad();
  history.replaceState(null, '', spRedirect());
  showTab('settings'); setPage = 'spotify';
  if (q.has('error')) { spMsg = tr('sp_err_denied'); renderSettings(); return; }
  if (!st.verifier || q.get('state') !== st.state) { spMsg = tr('sp_err_state'); renderSettings(); return; }
  try {
    const r = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ grant_type: 'authorization_code', code: q.get('code'), redirect_uri: spRedirect(), client_id: st.clientId, code_verifier: st.verifier })
    });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const j = await r.json();
    spSave({ clientId: st.clientId, access: j.access_token, refresh: j.refresh_token, exp: Date.now() + j.expires_in * 1000 });
    spMsg = '';
  } catch (e) { spMsg = tr('sp_err_token') + ' (' + e.message + ')'; }
  renderSettings();
}
async function spRefresh() {
  const st = spLoad();
  if (!st.refresh || !st.clientId) return null;
  try {
    const r = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: st.refresh, client_id: st.clientId })
    });
    if (!r.ok) { spSave({ clientId: st.clientId }); return null; }
    const j = await r.json();
    spSave({ ...st, access: j.access_token, exp: Date.now() + j.expires_in * 1000, refresh: j.refresh_token || st.refresh });
    return j.access_token;
  } catch { return null; }
}
async function spToken() {
  const st = spLoad();
  return st.access && Date.now() < (st.exp || 0) - 30000 ? st.access : await spRefresh();
}
// Devuelve { err } o { nothing } o { at, playing, progress, type, item }
async function spPlayer(retry = true) {
  const tok = await spToken();
  if (!tok) return { err: 'auth' };
  let r;
  try { r = await fetch('https://api.spotify.com/v1/me/player', { headers: { Authorization: 'Bearer ' + tok } }); }
  catch { return { err: 'net' }; }
  const at = Date.now();
  if (r.status === 204) return { nothing: true };
  if (r.status === 401 && retry) { const st = spLoad(); spSave({ ...st, exp: 0 }); return spPlayer(false); }
  if (r.status === 401) { const cur = spLoad(); spSave({ clientId: cur.clientId }); return { err: 'auth' }; }   // sesión inválida: se borra, para no insistir en bucle
  if (r.status === 403) return { err: '403' };
  if (r.status === 429) return { err: '429' };
  if (!r.ok) return { err: 'net' };
  const j = await r.json();
  return { at, playing: !!j.is_playing, progress: j.progress_ms || 0, type: j.currently_playing_type, item: j.item || null };
}
let spPollErr = false;   // true si el aviso que se ve lo puso la consulta periódica (y solo ella lo borra)
function spShow(d) {
  const box = $('#spnow'); if (!box) return;
  if (d.err) { box.innerHTML = ''; spSetMsg(tr('sp_err_' + d.err)); spPollErr = true; if (d.err === 'auth') renderSettings(); return; }
  if (spPollErr) { spSetMsg(''); spPollErr = false; }
  if (d.nothing || !d.item) { box.innerHTML = '<span>' + esc(d.type && d.type !== 'track' ? tr('sp_notrack') : tr('sp_nothing')) + '</span>'; return; }
  const it = d.item, art = (it.artists || []).map(a => a.name).join(', ');
  box.innerHTML = '<b>' + esc(it.name || '') + '</b><span>' + esc(art) + '</span><span>' + mmss(d.progress) + ' / ' + mmss(it.duration_ms) + ' · ' + tr(d.playing ? 'sp_playing' : 'sp_paused') + '</span>';
}
async function spPoll() { if (!$('#spnow') || !spOn()) return; spShow(await spPlayer()); }
function spStop() { clearInterval(spTimer); spTimer = 0; }
function spStart() { spStop(); spPoll(); spTimer = setInterval(spPoll, 3000); }

/* ---------- Spotify (etapa 2): la letra sigue a Spotify ---------- */
const SPS = { item: null, playing: false, progress: 0, at: 0, active: false, timer: 0, dismissed: '' };
const spOffs = load('kashi.spoff', {});   // ajuste de tiempo por canción cuando se sigue a Spotify
const spActive = () => !!(K.on && SPS.active);
const normT = t => (t || '').toLowerCase().replace(/[\(\[（【].*?[\)\]）】]/g, '').replace(/[^\p{L}\p{N}]+/gu, '');
const spArtists = it => (it.artists || []).map(a => a.name).join(', ');
// ¿lo que suena en Spotify es la canción abierta? La duración manda; el título ayuda.
function spMatches(it, sg) {
  if (!it || !sg) return false;
  const nt = normT(it.name), ns = normT(sg.title);
  const titleOk = !!(nt && ns && (nt.includes(ns) || ns.includes(nt)));
  if (!sg.duration) return titleOk;
  const d = Math.abs(it.duration_ms / 1000 - sg.duration);
  return d <= 4 || (titleOk && d <= 20);
}
function spBar() {
  const bar = $('#spbar'), it = SPS.item;
  const show = !!(K.on && song && it && !SPS.active && it.id !== SPS.dismissed);
  bar.hidden = !show;
  if (show) $('#spbtxt').textContent = tr('sp_bar', { t: it.name + ' — ' + spArtists(it) });
}
function spApply() {
  const was = SPS.active, root = $('#v-song');
  const match = !!(K.on && song && spMatches(SPS.item, song));
  SPS.active = match;
  root.classList.toggle('spmode', match);
  if (match && !was) { K.offT = K.off; K.off = spOffs[song.id] != null ? spOffs[song.id] : 0; $('#off').textContent = (K.off > 0 ? '+' : '') + K.off.toFixed(1) + ' s'; K.done = false; K.p0 = -3.5; }
  if (!match && was) { K.off = K.offT || 0; $('#off').textContent = (K.off > 0 ? '+' : '') + K.off.toFixed(1) + ' s'; K.run = false; cancelAnimationFrame(K.raf); unlock(); $('#play').innerHTML = ICON_PLAY; }
  if (match) {
    if (SPS.playing && !K.run) { K.run = true; lock(); cancelAnimationFrame(K.raf); tick(); }
    else if (!SPS.playing && K.run) { K.run = false; cancelAnimationFrame(K.raf); unlock(); tick(); }
    else tick();
  }
  spBar();
}
async function spPollK() {
  if (!K.on || !song) return;
  const d = await spPlayer();
  if (!K.on || !song) return;
  if (d.err) { if (d.err === 'auth') spKStop(); return; }
  if (d.nothing || !d.item) { SPS.item = null; SPS.playing = false; }
  else { SPS.item = d.item; SPS.playing = d.playing; SPS.progress = d.progress / 1000; SPS.at = d.at; }
  spApply();
}
function spKStart() { if (!spOn()) return; clearInterval(SPS.timer); spPollK(); SPS.timer = setInterval(spPollK, 2500); }
function spKStop() {
  clearInterval(SPS.timer); SPS.timer = 0;
  if (SPS.active) { SPS.active = false; K.run = false; cancelAnimationFrame(K.raf); K.off = K.offT || 0; $('#play').innerHTML = ICON_PLAY; }
  SPS.item = null; $('#v-song').classList.remove('spmode'); $('#spbar').hidden = true;
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && K.on && SPS.timer) spPollK(); });
function spUi() { const b = $('#spnowbtn'); if (b) b.hidden = !spOn(); }
// elige la letra que mejor encaja con lo que suena: con tiempos primero y duración parecida
function spPick(list, it) {
  const dur = it.duration_ms / 1000, score = x => (x.synced ? 0 : 100) + (x.duration ? Math.abs(x.duration - dur) : 50);
  return list.slice().sort((a, b) => score(a) - score(b))[0] || null;
}
async function spOpenPlaying(fromBar) {
  const say = t => { if (fromBar) $('#spbtxt').textContent = t; else { showTab('search'); $('#results').innerHTML = '<p class="msg">' + esc(t) + '</p>'; } };
  say(tr('searching'));
  const d = await spPlayer();
  if (d.err) { say(tr('sp_err_' + d.err)); return; }
  if (d.nothing || !d.item) { say(tr('sp_nothing')); return; }
  const it = d.item, first = (it.artists || [])[0];
  let list = [];
  try { list = await searchSongs(it.name + ' ' + (first ? first.name : '')); if (!list.length) list = await searchSongs(it.name); }
  catch { say(tr('net_fail')); return; }
  const best = spPick(list, it);
  if (!best) { say(tr('sp_nolyrics')); return; }
  openSong(best);
  if (best.synced && !K.on) $('#kmode').click();
}
$('#spnowbtn').addEventListener('click', () => spOpenPlaying(false));
$('#spbopen').addEventListener('click', () => spOpenPlaying(true));
$('#spbx').addEventListener('click', () => { if (SPS.item) SPS.dismissed = SPS.item.id; spBar(); });
