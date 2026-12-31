/* js/00-core.js
   Utilidades básicas y almacenamiento (localStorage + IndexedDB), ajustes guardados y estado compartido. */
'use strict';

const $ = s => document.querySelector(s);
const esc = s => s.replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const DICT = 'https://cdn.jsdelivr.net/npm/kuromoji@0.1.2/dict/';

/* ---------- almacenamiento ---------- */
// Lo pequeño (ajustes) vive en localStorage. Lo grande (favoritas con furigana, historial) vive en IndexedDB,
// que tiene muchísimo más espacio. Si algo no se puede guardar, la app lo avisa en vez de fallar en silencio.
const BIG_KEYS = new Set(['kashi.favs', 'kashi.hist']);
let idbOk = true, dbPromise = null, toastTimer = 0;
function toast(msg) {
  const t = $('#toast'); if (!t) return;
  t.textContent = msg; t.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 7000);
}
function idbOpen() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((res, rej) => {
    if (typeof indexedDB === 'undefined') return rej(new Error('sin IndexedDB'));
    const r = indexedDB.open('kashi', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error || new Error('no se pudo abrir'));
    r.onblocked = () => rej(new Error('bloqueada'));
  });
  return dbPromise;
}
async function idbGet(key) {
  const db = await idbOpen();
  return new Promise((res, rej) => { const q = db.transaction('kv').objectStore('kv').get(key); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
}
async function idbSet(key, val) {
  const db = await idbOpen();
  return new Promise((res, rej) => {
    const tx = db.transaction('kv', 'readwrite'); tx.objectStore('kv').put(val, key);
    tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); tx.onabort = () => rej(tx.error || new Error('cancelada'));
  });
}
const load = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
// devuelve una promesa que dice si se pudo guardar (true) o no (false)
const save = (k, v) => {
  if (BIG_KEYS.has(k) && idbOk) {
    return idbSet(k, v).then(() => true).catch(e => { console.error(e); toast(tr('db_full')); return false; });
  }
  try { localStorage.setItem(k, JSON.stringify(v)); return Promise.resolve(true); }
  catch (e) { toast(tr('db_full')); return Promise.resolve(false); }
};
let favs = load('kashi.favs', []);   // al arrancar, lo de versiones anteriores; storeInit() lo sustituye por lo de IndexedDB
const prefs = Object.assign({ furi: true, fs: 22, lh: 2.35, font: 'Shippori Mincho B1', theme: 'auto', lang: 'es', colors: { dark: {}, light: {} } }, load('kashi.prefs', {}));
prefs.colors = prefs.colors || {}; prefs.colors.dark = prefs.colors.dark || {}; prefs.colors.light = prefs.colors.light || {};
const savePrefs = () => save('kashi.prefs', prefs);
let song = null;   // canción abierta (se usa también en los ajustes e idioma)
