// Corre en segundo plano para no congelar la pantalla.
// VERSIÓN DE DIAGNÓSTICO: informa cada paso para ver dónde se atora.
const t0 = Date.now();
const log = m => postMessage({ type: 'log', m: ((Date.now() - t0) / 1000).toFixed(1) + 's ' + m });
let tok = null, queue = [];
const DICT = 'https://cdn.jsdelivr.net/npm/kuromoji@0.1.2/dict/';

log('worker iniciado');
log('navegador: ' + (self.navigator && navigator.userAgent ? navigator.userAgent.slice(0, 90) : 'desconocido'));
self.addEventListener('error', e => log('ERROR en worker: ' + (e.message || 'sin detalle')));
self.addEventListener('unhandledrejection', e => log('ERROR promesa: ' + (e.reason && e.reason.message || e.reason)));

// Registrar cada descarga que haga kuromoji
if (self.XMLHttpRequest) {
  const _open = XMLHttpRequest.prototype.open, _send = XMLHttpRequest.prototype.send;
  let fixedOnce = false;
  XMLHttpRequest.prototype.open = function (method, url) {
    const original = String(url);
    // ARREGLO: kuromoji le quita una barra a "https://", dejándola como "https:/".
    // El navegador la toma como ruta de nuestro propio sitio y da 404. Aquí se la devolvemos.
    const fixed = original.replace(/^(https?:)\/(?!\/)/, '$1//');
    if (fixed !== original && !fixedOnce) { fixedOnce = true; log('dirección corregida: ' + original.slice(0, 40) + ' -> ' + fixed.slice(0, 40)); }
    this._u = fixed;
    const args = Array.prototype.slice.call(arguments); args[1] = fixed;
    return _open.apply(this, args);
  };
  XMLHttpRequest.prototype.send = function () {
    const u = this._u || '?', name = u.split('/').pop();
    log('pide ' + u);
    this.addEventListener('load', () => log('recibido ' + name + ' estado ' + this.status + ', ' + ((this.response && this.response.byteLength) || 0) + ' bytes, de ' + String(this.responseURL).slice(0, 60)));
    this.addEventListener('error', () => log('ERROR de red en ' + name));
    this.addEventListener('abort', () => log('cancelada ' + name));
    return _send.apply(this, arguments);
  };
} else { log('este navegador no tiene XMLHttpRequest en worker'); }

const kanjiRe = /[\u3400-\u4dbf\u4e00-\u9fff々〆ヶ]/;
const esc = s => s.replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const toHira = s => s.replace(/[\u30a1-\u30f6]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
function rubyToken(surface, reading) {
  if (!kanjiRe.test(surface) || !reading || reading === '*') return esc(surface);
  const a = [...surface], b = [...toHira(reading)];
  let pre = '', suf = '';
  while (a.length > 1 && b.length > 1 && !kanjiRe.test(a[0]) && toHira(a[0]) === b[0]) { pre += a.shift(); b.shift(); }
  while (a.length > 1 && b.length > 1 && !kanjiRe.test(a[a.length - 1]) && toHira(a[a.length - 1]) === b[b.length - 1]) { suf = a.pop() + suf; b.pop(); }
  return esc(pre) + '<ruby>' + esc(a.join('')) + '<rt>' + esc(b.join('')) + '</rt></ruby>' + esc(suf);
}
function run(job) {
  const out = {};
  for (const t of job.lines) {
    try {
      // cada palabra: [texto, lectura en hiragana (solo si tiene kanji), forma de diccionario]
      out[t] = tok.tokenize(t).map(x => {
        const s = x.surface_form;
        const r = kanjiRe.test(s) && x.reading && x.reading !== '*' ? toHira(x.reading) : '';
        const b = x.basic_form && x.basic_form !== '*' ? x.basic_form : s;
        return [s, r, b];
      });
    } catch (e) { out[t] = [[t, '', t]]; }
  }
  postMessage({ type: 'done', id: job.id, out });
}
try {
  log('cargando kuromoji.js desde el CDN');
  importScripts('https://cdn.jsdelivr.net/npm/kuromoji@0.1.2/build/kuromoji.js');
  log('kuromoji.js cargado; descargando diccionario');
  kuromoji.builder({ dicPath: DICT }).build((err, t) => {
    if (err) { log('ERROR al armar el diccionario: ' + (err.message || err)); postMessage({ type: 'error' }); return; }
    tok = t;
    log('diccionario LISTO');
    postMessage({ type: 'ready' });
    queue.splice(0).forEach(run);
  });
  log('diccionario en construcción (si no hay más mensajes, se atoró aquí)');
} catch (e) { log('ERROR al cargar kuromoji.js: ' + (e.message || e)); postMessage({ type: 'error' }); }
onmessage = e => { if (tok) run(e.data); else queue.push(e.data); };
