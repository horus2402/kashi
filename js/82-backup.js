/* js/82-backup.js
   Migración del almacenamiento, copia de seguridad (exportar/importar) y espacio usado. */
'use strict';

/* ---------- arranque del almacenamiento y migración desde localStorage ---------- */
async function storeMigrate(key, current) {
  const stored = await idbGet(key), legacy = load(key, null);
  if (Array.isArray(stored)) { if (legacy) localStorage.removeItem(key); return stored; }   // ya está en IndexedDB
  if (Array.isArray(legacy) && legacy.length) {                                              // versión anterior: se pasa a IndexedDB
    await idbSet(key, legacy);
    const back = await idbGet(key);
    if (Array.isArray(back) && back.length === legacy.length) localStorage.removeItem(key);   // solo se borra lo viejo si la copia nueva se verificó
    return legacy;
  }
  return current;
}
async function storeInit() {
  try {
    favs = await storeMigrate('kashi.favs', favs);
    hist = await storeMigrate('kashi.hist', hist);
    if (!$('#v-favs').hidden) renderFavs();
    if (!$('#v-history').hidden) renderHist();
    if (song) paintFav();
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});   // pide que iOS no borre estos datos solo
  } catch (e) {
    console.error(e); idbOk = false; toast(tr('db_fallback'));   // sin IndexedDB: se sigue con localStorage, que es más pequeño
  }
}
async function bkStorInfo() {
  const el = $('#bkstor');
  if (!el || !navigator.storage) return;
  try {
    const est = navigator.storage.estimate ? await navigator.storage.estimate() : null;
    const per = navigator.storage.persisted ? await navigator.storage.persisted() : false;
    const mb = n => (n / 1048576).toFixed(1) + ' MB';
    el.textContent = (est ? tr('bk_storage', { u: mb(est.usage || 0), q: mb(est.quota || 0) }) + ' ' : '') + tr(per ? 'bk_persist_yes' : 'bk_persist_no');
  } catch {}
}

/* ---------- copia de seguridad ---------- */
const BK_KEYS = { favs: 'kashi.favs', prefs: 'kashi.prefs', spoff: 'kashi.spoff', hist: 'kashi.hist' };
let bkMsg = '', bkPending = null;
function bkSetMsg(t) { bkMsg = t; const el = $('#bkmsg'); if (el) el.textContent = t; }
function bkBuild() {
  const data = {};
  data.favs = favs; data.hist = hist; data.prefs = load(BK_KEYS.prefs, {}); data.spoff = load(BK_KEYS.spoff, {});
  return { app: 'kashi', version: 1, exported: new Date().toISOString(), data };
}
async function bkExport() {
  const name = 'kashi-copia-' + new Date().toISOString().slice(0, 10) + '.json';
  const file = new File([JSON.stringify(bkBuild())], name, { type: 'application/json' });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Kashi' }); bkSetMsg(tr('bk_exported')); return; }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a');   // respaldo: descarga directa
  a.href = URL.createObjectURL(file); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  bkSetMsg(tr('bk_exported'));
}
function bkParse(text) {
  let o; try { o = JSON.parse(text); } catch { return null; }
  if (!o || o.app !== 'kashi' || !o.data || !Array.isArray(o.data.favs || [])) return null;
  return { favs: Array.isArray(o.data.favs) ? o.data.favs : [], hist: Array.isArray(o.data.hist) ? o.data.hist : [], prefs: o.data.prefs || {}, spoff: o.data.spoff || {} };
}
async function bkApply(mode) {
  const b = bkPending; if (!b) return;
  let ok = true;
  if (mode === 'replace') {
    ok = (await save(BK_KEYS.favs, b.favs)) && (await save(BK_KEYS.hist, b.hist.slice(0, 30)));
    save(BK_KEYS.prefs, b.prefs); save(BK_KEYS.spoff, b.spoff);
  } else {   // combinar: se agregan las del archivo; si una canción está en los dos lados, gana la del archivo
    const curF = favs, curH = hist;
    const mergedF = [...curF.map(x => b.favs.find(y => y.id === x.id) || x), ...b.favs.filter(y => !curF.some(x => x.id === y.id))];
    const mergedH = [...curH.map(x => b.hist.find(y => y.id === x.id) || x), ...b.hist.filter(y => !curH.some(x => x.id === y.id))].sort((p, q) => (q.at || 0) - (p.at || 0)).slice(0, 30);
    ok = (await save(BK_KEYS.favs, mergedF)) && (await save(BK_KEYS.hist, mergedH));
    save(BK_KEYS.spoff, { ...b.spoff, ...load(BK_KEYS.spoff, {}) });
  }
  if (!ok) { bkSetMsg(tr('bk_fail')); return; }   // no se recarga si algo no se guardó
  location.reload();   // se recarga para que todo use los datos nuevos
}
