/* js/50-navigation.js
   Pestañas del menú principal. */
'use strict';

/* ---------- navegación ---------- */
const tabs = { search: $('#v-search'), history: $('#v-history'), favs: $('#v-favs'), settings: $('#v-settings') };
function showTab(name) {
  for (const [k, el] of Object.entries(tabs)) el.hidden = k !== name;
  document.querySelectorAll('.tabs button').forEach(b => { if (b.dataset.tab === name) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  if (name === 'favs') renderFavs();
  if (name === 'history') renderHist();
  if (name === 'settings') { setPage = 'root'; renderSettings(); } else spStop();
  if (name === 'search') spUi();
}
document.querySelectorAll('.tabs button').forEach(b => b.addEventListener('click', () => showTab(b.dataset.tab)));
