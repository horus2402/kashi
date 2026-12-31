# Kashi 歌詞

App web personal (PWA) para cantar en japonés: busca letras, las muestra con **furigana**, tiene **modo karaoke**
sincronizado con **Spotify**, favoritas, historial y copia de seguridad. Sin anuncios, sin servidor propio.
Se publica en GitHub Pages y se instala en la pantalla de inicio del iPhone (no necesita App Store ni Mac).

> Uso personal. Las letras tienen derechos de autor: este repositorio **no incluye letras**, se descargan en el
> momento desde LRCLIB y se guardan solo en el teléfono de quien usa la app. No está pensada para publicarse.

## Estructura

| Archivo | Para qué sirve |
|---|---|
| `index.html` | Pantallas (HTML) y la lista de scripts que se cargan, **en orden** |
| `style.css` | Todo el diseño. Colores, redondeos y fuentes están al principio (sección 1) |
| `js/` | La lógica, partida por tema (ver abajo) |
| `furi-worker.js` | Calcula el furigana en segundo plano (Web Worker + kuromoji) |
| `sw.js` | Service worker: uso sin conexión y actualizaciones |
| `manifest.webmanifest`, `icon-*.png` | Datos para instalar la app |
| `tests/` | Pruebas automáticas (`node tests/run.js`) |

### Los archivos de `js/`

Se cargan en este orden y **comparten las mismas variables** (no son módulos): un archivo puede usar lo que
definieron los anteriores al arrancar, y lo de cualquier archivo dentro de funciones.

| Archivo | Contenido |
|---|---|
| `00-core.js` | Utilidades (`$`, `esc`), almacenamiento (localStorage + IndexedDB), ajustes guardados, estado compartido |
| `10-i18n.js` | Textos en español e inglés (`I18N`), `tr()`, `applyLang()` |
| `20-theme.js` | Tema claro/oscuro, colores personalizados, fuente de la letra |
| `30-furigana.js` | Comunicación con el worker, ruby por palabra, caché de lecturas |
| `40-lyrics-api.js` | Búsqueda en LRCLIB, lectura del formato LRC |
| `50-navigation.js`, `51-search.js`, `52-favorites.js` | Pestañas, búsqueda, favoritas |
| `60-song-view.js` | Pantalla de canción |
| `70-karaoke.js` | Karaoke con cronómetro, reinicio, posición recordada |
| `75-word-menu.js` | Menú de palabra: cambiar furigana, significado (Jotoba) |
| `80-history.js` | Historial (últimas 30) |
| `82-backup.js` | Migración del almacenamiento, copia de seguridad, espacio usado |
| `85-spotify.js` | Inicio de sesión (PKCE), "suena ahora", sincronización, aviso de cambio de canción |
| `90-settings.js` | Ajustes y submenús |
| `92-paste-and-clear.js` | Botón X del buscador, pegar letra |
| `95-device.js` | Cosas del iPhone: girar la pantalla, bloqueo de zoom |
| `99-start.js` | Arranque |

## Publicar cambios

1. Sube a GitHub (Add file → Upload files, **arrastrando la carpeta `js/` completa**) los archivos que cambiaron.
2. Espera 1–2 minutos y cierra y abre la app. La esquina de Buscar muestra el número de versión (`vNN`).
3. **Todos los archivos de `js/` tienen que estar subidos**: si falta uno, el service worker no se instala y la app no arranca.

Al **agregar un archivo nuevo** hay que: enlazarlo en `index.html` (en el orden correcto), añadirlo a `SHELL` en `sw.js`,
y subir la versión de caché en `sw.js` (`kashi-vN`). La prueba `tests/smoke.test.js` avisa si se olvida alguno.
Al **cambiar cualquier cosa visible**, sube también el número de versión en `index.html` (`id="ver"`).

## Pruebas

```
node tests/run.js          # todas (necesita Node 20 o más reciente)
node tests/spotify.test.js # una sola
```

Simulan un navegador (`tests/harness.js`) y cargan los mismos archivos que `index.html`. Cubren: arranque y
traducciones, karaoke, furigana y letras, tema y ajustes, almacenamiento (migración, errores, respaldo), historial y
copia de seguridad, y Spotify (inicio de sesión, errores, sincronización). **No prueban el aspecto** ni el iPhone real:
eso hay que mirarlo en el teléfono.

## Datos y privacidad

- **IndexedDB** (`kashi`): favoritas (con su furigana calculado y correcciones) e historial.
- **localStorage**: ajustes (`kashi.prefs`), tiempos de Spotify por canción (`kashi.spoff`), sesión de Spotify (`kashi.spotify`).
- La **copia de seguridad** exporta favoritas, historial, ajustes y tiempos de Spotify. **No** exporta la sesión de Spotify.
- Nada sale del teléfono salvo las consultas a LRCLIB (letras), Jotoba (significados), Spotify (lo que suena) y el CDN
  de jsDelivr (diccionario de furigana).

## Reglas al programar

- Todo texto visible va por `tr('clave')` y se agrega en **español e inglés** en `js/10-i18n.js` (la prueba lo exige).
- Un fallo al guardar nunca debe ser silencioso: `save()` devuelve `true/false` y avisa con `toast()`.
- Los estilos nuevos usan las variables de `style.css` (sección 1), no colores sueltos.
- Una consulta repetida (por ejemplo a Spotify) nunca debe poder entrar en bucle: ante un error persistente se detiene.

## Límites conocidos

- iOS **no permite bloquear la rotación** a una web app; se compensa recentrando la letra al girar.
- El zoom está desactivado (`user-scalable=no` + bloqueo de gestos); quita una ayuda de accesibilidad a propósito.
- Spotify en modo desarrollo exige que el dueño de la app tenga **Premium** y limita a 5 usuarios.
- El furigana usa kuromoji (diccionario antiguo): falla con nombres y lecturas poéticas; por eso se puede corregir por palabra.
- LRCLIB es comunitario: su catálogo de J-pop tiene huecos (para eso existe "Pegar letra").

## Ideas pendientes

Correcciones de furigana para todas las canciones · resaltado fluido dentro de la línea · guardar palabras / tarjetas
(Anki) · soporte de chino (pinyin) y coreano (romanización) · más fuentes de letras · importar archivos `.lrc`.
