/* js/40-lyrics-api.js
   Búsqueda de letras en LRCLIB y lectura del formato LRC. */
'use strict';

/* ---------- LRCLIB ---------- */
async function searchSongs(q) {
  const get = async qs => { try { const r = await fetch('https://lrclib.net/api/search?' + qs); return r.ok ? await r.json() : []; } catch { return null; } };
  const res = await Promise.all([get('q=' + encodeURIComponent(q)), get('track_name=' + encodeURIComponent(q))]);
  if (res[0] === null && res[1] === null) throw new Error('red');
  const seen = new Set(), out = [];
  for (const x of [...(res[0] || []), ...(res[1] || [])]) {
    if (seen.has(x.id) || x.instrumental || !(x.syncedLyrics || x.plainLyrics)) continue;
    seen.add(x.id);
    out.push({ id: x.id, title: x.trackName, artist: x.artistName, album: x.albumName, duration: x.duration, plain: x.plainLyrics || '', synced: x.syncedLyrics || '' });
  }
  return out;
}
function parseLrc(s) {
  const out = [];
  for (const raw of s.split(/\r?\n/)) {
    const stamps = [...raw.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)];
    if (!stamps.length) continue;
    const text = raw.replace(/\[[^\]]*\]/g, '').trim();
    for (const m of stamps) out.push({ t: parseInt(m[1], 10) * 60 + parseFloat(m[2]), text });
  }
  return out.sort((x, y) => x.t - y.t);
}
