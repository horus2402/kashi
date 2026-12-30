// Corre en segundo plano para no congelar la pantalla
let tok = null, queue = [];
const DICT = 'https://cdn.jsdelivr.net/npm/kuromoji@0.1.2/dict/';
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
    try { out[t] = tok.tokenize(t).map(x => rubyToken(x.surface_form, x.reading)).join(''); }
    catch (e) { out[t] = esc(t); }
  }
  postMessage({ type: 'done', id: job.id, out });
}
try {
  importScripts('https://cdn.jsdelivr.net/npm/kuromoji@0.1.2/build/kuromoji.js');
  kuromoji.builder({ dicPath: DICT }).build((err, t) => {
    if (err) { postMessage({ type: 'error' }); return; }
    tok = t;
    postMessage({ type: 'ready' });
    queue.splice(0).forEach(run);
  });
} catch (e) { postMessage({ type: 'error' }); }
onmessage = e => { if (tok) run(e.data); else queue.push(e.data); };
