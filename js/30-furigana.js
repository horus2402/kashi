/* js/30-furigana.js
   Furigana: comunicación con el Web Worker, ruby por palabra y caché de lecturas. */
'use strict';

/* ---------- furigana (en un Web Worker) ---------- */
const tokCache = new Map();
let worker = null, jobId = 0, workerReady = false;
const pending = new Map();
let diag = [], diagStart = 0, diagTimer = 0;
function updateDiag() {
  const el = document.getElementById('fdiag');
  if (!el) return;
  if (workerReady) { el.hidden = true; return; }
  const secs = Math.round((Date.now() - diagStart) / 1000);
  el.hidden = false;
  el.textContent = 'Diagnóstico de furigana (' + secs + ' s' + (secs >= 90 ? ', pasó de 90 s sin terminar' : '') + ')\n' + diag.slice(-14).join('\n');
}
function failAll() {
  pending.forEach(cb => cb(null)); pending.clear();
  if (worker) { worker.terminate(); worker = null; }
  workerReady = false;
}
function getWorker() {
  if (worker) return worker;
  try {
    if (diag.length) diag.push('--- reintento ---');
    diagStart = Date.now();
    diag.push('0.0s (pantalla) creando worker');
    clearInterval(diagTimer);
    diagTimer = setInterval(() => { if (workerReady) clearInterval(diagTimer); updateDiag(); }, 1000);
    worker = new Worker('furi-worker.js');
    worker.onmessage = e => {
      const m = e.data;
      if (m.type === 'log') { diag.push(m.m); updateDiag(); }
      else if (m.type === 'ready') { workerReady = true; updateDiag(); }
      else if (m.type === 'done') { const cb = pending.get(m.id); pending.delete(m.id); if (cb) cb(m.out); }
      else if (m.type === 'error') { diag.push('(el worker reportó un error)'); failAll(); updateDiag(); }
    };
    worker.onerror = ev => { diag.push('ERROR al iniciar furi-worker.js: ' + (ev.message || 'sin detalle (¿el archivo está subido?)')); failAll(); updateDiag(); };
  } catch { worker = null; }
  return worker;
}
function computeFuri(texts) {
  return new Promise(res => {
    const w = getWorker();
    if (!w) return res(null);
    const id = ++jobId; pending.set(id, res);
    w.postMessage({ id, lines: texts });
  });
}
const kanjiRe = /[\u3400-\u4dbf\u4e00-\u9fff々〆ヶ]/;
const jpRe = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff々〆ヶ]/;
const toHira = t => t.replace(/[\u30a1-\u30f6]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
// pone la lectura solo sobre los kanji, dejando fuera la parte en kana (okurigana)
function rubyToken(surface, reading) {
  const a = [...surface], b = [...toHira(reading)];
  let pre = '', suf = '';
  while (a.length > 1 && b.length > 1 && !kanjiRe.test(a[0]) && toHira(a[0]) === b[0]) { pre += a.shift(); b.shift(); }
  while (a.length > 1 && b.length > 1 && !kanjiRe.test(a[a.length - 1]) && toHira(a[a.length - 1]) === b[b.length - 1]) { suf = a.pop() + suf; b.pop(); }
  return esc(pre) + '<ruby>' + esc(a.join('')) + '<rt>' + esc(b.join('')) + '</rt></ruby>' + esc(suf);
}
function lineHtml(text) {
  const toks = tokCache.get(text);
  if (!Array.isArray(toks)) return esc(text);
  const fx = (song && song.fixes) || {};
  return toks.map(([s, r, b]) => {
    const rd = (Object.prototype.hasOwnProperty.call(fx, s) && fx[s]) || r;
    const inner = rd ? rubyToken(s, rd) : esc(s);
    return jpRe.test(s) ? '<span class="w" data-s="' + esc(s) + '" data-b="' + esc(b) + '" data-r="' + esc(rd) + '">' + inner + '</span>' : inner;
  }).join('');
}
const tokMap = () => { const o = {}; for (const l of lines) if (l.text && tokCache.has(l.text)) o[l.text] = tokCache.get(l.text); return o; };
let statusText = '';
const setStatus = t => { statusText = t.trim(); const el = $('#fstat'); if (el) el.textContent = statusText; };
