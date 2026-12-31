/* js/52-favorites.js
   Lista de favoritas. */
'use strict';

/* ---------- favoritas ---------- */
function renderFavs() {
  const box = $('#favlist');
  box.innerHTML = favs.length
    ? favs.map((s, i) => cardHtml(s, i, 'data-f')).join('')
    : '<p class="msg">' + tr('no_favs') + '</p>';
}
$('#favlist').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b) openSong(favs[+b.dataset.f]); });
const isFav = s => favs.some(f => f.id === s.id);
function paintFav() {
  const on = isFav(song);
  $('#fav').textContent = on ? '♥' : '♡';
  $('#fav').setAttribute('aria-pressed', on);
  $('#fav').setAttribute('aria-label', on ? tr('fav_remove') : tr('fav_add'));
}
$('#fav').addEventListener('click', () => {
  if (isFav(song)) favs = favs.filter(f => f.id !== song.id);
  else { song.tok = tokMap(); delete song.furi; favs.unshift({ ...song }); }
  save('kashi.favs', favs); paintFav();
});
