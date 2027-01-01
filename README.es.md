# 歌詞 (Kashi)

**[English](README.md)** | **Español**

App web personal (PWA) para cantar en japonés: busca letras, las muestra con **furigana**, tiene **modo karaoke**
sincronizado con **Spotify**, favoritas, historial y copia de seguridad. Sin anuncios, sin servidor propio.
Se publica en GitHub Pages y se instala en la pantalla de inicio del iPhone (no necesita App Store ni Mac).

## Aviso legal

- **Este repositorio no contiene letras de canciones.** Las letras pertenecen a sus autores y editoriales. La app las
  descarga *en el momento*, desde el dispositivo de quien la usa, a un servicio comunitario de terceros (LRCLIB), y
  solo las guarda en ese mismo dispositivo. El autor no aloja ni distribuye letras.
- Es un **proyecto personal, gratuito y sin fines de lucro**. Se ofrece **tal cual, sin garantías** (ver `LICENSE`).
- **No está afiliado** a Spotify, LRCLIB, Jotoba, EDRDG, Google, Utaten, Uta-Net, J-Lyric ni a ningún sitio o servicio
  de letras. Los nombres pertenecen a sus dueños.
- **Cada persona es responsable** de cumplir las leyes de su país y los términos de los servicios que use con esta
  app (LRCLIB, Jotoba, Spotify). Se recomienda usarla solo para uso personal.
- **No conviene publicar una copia abierta al público** con anuncios, cobros o promoción: la idea es que cada quien
  despliegue la suya (ver *Usar tu propia copia*).
- Si eres titular de derechos y quieres que algo se retire o se corrija, abre un *issue* en este repositorio.

## Licencia

El **código** de este proyecto se publica bajo la **licencia MIT** (archivo `LICENSE`). La licencia cubre solo el
código: no cubre letras, datos de diccionario, fuentes ni ningún material de terceros, que tienen sus propias licencias.

## Créditos y licencias de terceros

Nada de esto se redistribuye dentro del repositorio: se carga desde sus propios servidores en el momento de usarlo.

| Qué | Para qué | Licencia / nota |
|---|---|---|
| [LRCLIB](https://lrclib.net) | Letras (con tiempos cuando hay) | Proyecto de código abierto y comunitario con API gratuita. Las letras son de sus dueños |
| [Jotoba](https://jotoba.de) | Significados de palabras | Código AGPL-3.0+. Sus datos vienen sobre todo de [EDRDG](https://www.edrdg.org) (JMdict, etc.) bajo **CC BY-SA 3.0**: se exige atribución, y la app la muestra junto a cada definición |
| [kuromoji.js](https://github.com/takuyaa/kuromoji.js) | Furigana (análisis del japonés) | Apache-2.0. Usa el diccionario IPADIC, con su propia licencia. Se carga desde el CDN de [jsDelivr](https://www.jsdelivr.com) |
| [Google Fonts](https://fonts.google.com) | Fuentes de la letra | Licencias libres (SIL Open Font License) en cada familia |
| [Spotify Web API](https://developer.spotify.com) | Saber qué suena y en qué segundo | Spotify es marca de Spotify AB. Cada persona registra su propia app de Spotify (ver abajo) y acepta sus términos |

Los íconos de la pantalla de inicio (`icon-*.png`) son provisionales y se reemplazarán por uno propio. El ícono de historial de
la barra inferior es un dibujo vectorial recreado a partir de una imagen que aportó el autor: si esa imagen viene de una
biblioteca de íconos, hay que añadir aquí su atribución y revisar su licencia.

## Usar tu propia copia

1. Haz un *fork* o descarga el repositorio y súbelo a tu propia cuenta de GitHub (debe ser **público** para usar GitHub Pages gratis).
2. En *Settings → Pages*, elige *Deploy from a branch* → `main` → `/ (root)`.
3. Abre la dirección en Safari y usa *Compartir → Agregar a pantalla de inicio*.
4. **Spotify (opcional):** en [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard) crea una app,
   registra como *Redirect URI* la dirección de tu copia (con barra final; aparece en *Ajustes → Spotify*) y pega su
   *Client ID* en la app. En modo desarrollo Spotify exige que el dueño de la app tenga **Premium** y limita los usuarios.
   El Client ID no es secreto y **no se incluye** en el código: cada quien usa el suyo.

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
| `LICENSE` | Licencia MIT del código |
| `README.md`, `README.es.md` | Este documento, en inglés y en español |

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

- Spotify en modo desarrollo exige que el dueño de la app tenga **Premium** y limita a 5 usuarios.
- El furigana usa kuromoji (diccionario antiguo): falla con nombres y lecturas poéticas; por eso se puede corregir por palabra.
- LRCLIB es comunitario: su catálogo de J-pop tiene huecos (para eso existe "Pegar letra").
