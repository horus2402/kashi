/* js/95-device.js
   Comportamientos del iPhone: recálculo al girar, línea del karaoke centrada y bloqueo de zoom. */
'use strict';

/* ---------- recálculo al girar el teléfono (iOS) ---------- */
function relayout() {
  const m = document.querySelector('meta[name="viewport"]');
  if (m) { const c = m.content; m.content = c.replace('maximum-scale=1', 'maximum-scale=1.01'); setTimeout(() => { m.content = c; }, 150); }
  window.scrollTo(0, 0); void document.body.offsetHeight;
}
window.addEventListener('orientationchange', () => { setTimeout(relayout, 300); setTimeout(relayout, 900); });

/* ---------- karaoke: la línea actual se queda centrada al girar el teléfono ---------- */
function recenter() {
  if (!K.on) return;
  const el = lyricsEl.querySelector('.ln.now');
  if (el) el.scrollIntoView({ block: 'center', behavior: 'auto' });
}
window.addEventListener('orientationchange', () => { [350, 900, 1500].forEach(ms => setTimeout(recenter, ms)); });   // varios intentos: iOS termina de acomodar la pantalla poco a poco
let recenterTimer = 0;
window.addEventListener('resize', () => { clearTimeout(recenterTimer); recenterTimer = setTimeout(recenter, 150); });

/* ---------- sin zoom ---------- */
// Safari en iPhone a veces ignora user-scalable=no; este bloqueo de gestos cubre el pellizco.
['gesturestart', 'gesturechange', 'gestureend'].forEach(ev => document.addEventListener(ev, e => e.preventDefault(), { passive: false }));
