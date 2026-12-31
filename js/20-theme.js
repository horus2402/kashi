/* js/20-theme.js
   Tema claro/oscuro, colores personalizados y fuente de la letra. */
'use strict';

/* ---------- tema, colores y fuente ---------- */
const COLOR_KEYS = ['bg', 'surf', 'line', 'ink', 'dim', 'hot'];
const COLOR_DEFAULTS = {
  dark:  { bg: '#14172b', surf: '#1d2140', line: '#2d3260', ink: '#ece9f7', dim: '#9296bd', hot: '#e4465b' },
  light: { bg: '#f5f3fa', surf: '#ffffff', line: '#dcd8ec', ink: '#1a1d3a', dim: '#666b95', hot: '#c9304a' }
};
// fuentes: las de "sistema" ya vienen en el iPhone; las demás se descargan de Google Fonts al elegirlas
const FONTS = [
  { id: 'Shippori Mincho B1', label: 'Shippori Mincho · serif', k: 'serif', g: 'Shippori+Mincho+B1:wght@500;700' },
  { id: 'Noto Serif JP', label: 'Noto Serif JP · serif', k: 'serif', g: 'Noto+Serif+JP:wght@500;700' },
  { id: 'Zen Old Mincho', label: 'Zen Old Mincho · serif', k: 'serif', g: 'Zen+Old+Mincho:wght@500;700' },
  { id: 'Yuji Syuku', label: 'Yuji Syuku · pincel / brush', k: 'serif', g: 'Yuji+Syuku' },
  { id: 'Noto Sans JP', label: 'Noto Sans JP · sans', k: 'sans', g: 'Noto+Sans+JP:wght@500;700' },
  { id: 'Zen Kaku Gothic New', label: 'Zen Kaku Gothic New · sans', k: 'sans', g: 'Zen+Kaku+Gothic+New:wght@500;700' },
  { id: 'Zen Maru Gothic', label: 'Zen Maru Gothic · redonda / rounded', k: 'sans', g: 'Zen+Maru+Gothic:wght@500;700' },
  { id: 'M PLUS Rounded 1c', label: 'M PLUS Rounded 1c · redonda / rounded', k: 'sans', g: 'M+PLUS+Rounded+1c:wght@500;700' },
  { id: 'Kiwi Maru', label: 'Kiwi Maru · redonda / rounded', k: 'serif', g: 'Kiwi+Maru:wght@400;500' },
  { id: 'Klee One', label: 'Klee One · escritura / handwriting', k: 'serif', g: 'Klee+One:wght@400;600' },
  { id: 'Hiragino Mincho ProN', label: 'Hiragino Mincho · sistema / system', k: 'serif', g: null },
  { id: 'Hiragino Sans', label: 'Hiragino Sans · sistema / system', k: 'sans', g: null },
  { id: 'Hiragino Maru Gothic ProN', label: 'Hiragino Maru Gothic · sistema / system', k: 'sans', g: null }
];
const hex2rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const rgb2hex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const resolvedTheme = () => prefs.theme === 'auto' ? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : prefs.theme;
function applyTheme() {
  const root = document.documentElement;
  if (prefs.theme === 'auto') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', prefs.theme);
  const custom = prefs.colors[resolvedTheme()] || {};
  for (const k of COLOR_KEYS) { if (custom[k]) root.style.setProperty('--' + k, custom[k]); else root.style.removeProperty('--' + k); }
  if (custom.hot) {   // el acento define también sus tonos derivados
    const rgb = hex2rgb(custom.hot);
    root.style.setProperty('--hotsoft', 'rgba(' + rgb.join(',') + ',.15)');
    root.style.setProperty('--hot-press', rgb2hex(rgb.map(v => v * 0.8)));
    root.style.setProperty('--on-hot', (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255 > 0.62 ? '#111111' : '#ffffff');
  } else { for (const v of ['--hotsoft', '--hot-press', '--on-hot']) root.style.removeProperty(v); }
  const m = document.querySelector('meta[name="theme-color"]');
  if (m) m.content = getComputedStyle(root).getPropertyValue('--bg').trim() || '#14172b';
}
function applyLyricFont() {
  const f = FONTS.find(x => x.id === prefs.font) || FONTS[0];
  if (f.g && f.id !== 'Shippori Mincho B1' && !document.querySelector('link[data-gf="' + f.g + '"]')) {
    const l = document.createElement('link');
    l.rel = 'stylesheet'; l.dataset.gf = f.g; l.href = 'https://fonts.googleapis.com/css2?family=' + f.g + '&display=swap';
    document.head.appendChild(l);
  }
  const fb = f.k === 'serif' ? '"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif' : '"Hiragino Sans","Noto Sans JP",sans-serif';
  document.documentElement.style.setProperty('--jp', '"' + f.id + '",' + fb);
}
applyTheme(); applyLyricFont();
matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => { if (prefs.theme === 'auto') applyTheme(); });
