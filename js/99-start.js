/* js/99-start.js
   Arranque de la app. */
'use strict';

/* ---------- arranque ---------- */
applyLang(); spUi();
storeInit();   // pasa las favoritas y el historial a IndexedDB (si venían de localStorage)
document.addEventListener('touchstart', () => {}, { passive: true }); // permite que :active (efecto al presionar) funcione en iOS
getWorker(); // empieza a preparar el diccionario en segundo plano
applyPrefs();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(r => { r.update(); }).catch(() => {});
