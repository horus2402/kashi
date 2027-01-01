# 歌詞 (Kashi)

**English** | **[Español](README.es.md)**

A personal, free, open-source web app (PWA) for singing in Japanese: it searches lyrics, shows them with **furigana**,
has a **karaoke mode** synced with **Spotify**, favorites, history and backups. No ads and no server of its own.
It is published on GitHub Pages and installed on the iPhone home screen (no App Store and no Mac needed).

## Legal notice

- **This repository contains no song lyrics.** Lyrics belong to their authors and publishers. The app downloads them
  *on demand*, from the device of whoever uses it, from a third-party community service (LRCLIB), and only stores them on
  that same device. The author does not host or distribute lyrics.
- It is a **personal, free, non-profit project**. It is provided **"as is", without warranty** (see `LICENSE`).
- It is **not affiliated** with Spotify, LRCLIB, Jotoba, EDRDG, Google, Utaten, Uta-Net, J-Lyric or any lyrics site or
  service. All names belong to their owners.
- **Each person is responsible** for complying with the laws of their country and the terms of the services they use with
  this app (LRCLIB, Jotoba, Spotify). Personal use only is recommended.
- **Please do not publish an openly public copy** with ads, payments or promotion: the idea is that everyone deploys their
  own (see *Use your own copy*).
- If you are a rights holder and want something removed or corrected, please open an *issue* in this repository.

## License

The project's **source code** is published under the **MIT license** (`LICENSE` file). The license covers only the code:
it does not cover lyrics, dictionary data, fonts or any third-party material, which have their own licenses.

## Credits and third-party licenses

None of this is redistributed inside the repository: it is loaded from its own servers at the moment of use.

| What | Used for | License / note |
|---|---|---|
| [LRCLIB](https://lrclib.net) | Lyrics (with timing when available) | Open-source community project with a free API. The lyrics belong to their owners |
| [Jotoba](https://jotoba.de) | Word meanings | Code is AGPL-3.0+. Its data mostly comes from [EDRDG](https://www.edrdg.org) (JMdict, etc.) under **CC BY-SA 3.0**: attribution is required, and the app shows it next to every definition |
| [kuromoji.js](https://github.com/takuyaa/kuromoji.js) | Furigana (Japanese analysis) | Apache-2.0. Uses the IPADIC dictionary, with its own license. Loaded from the [jsDelivr](https://www.jsdelivr.com) CDN |
| [Google Fonts](https://fonts.google.com) | Lyrics fonts | Free licenses (SIL Open Font License) for each family |
| [Spotify Web API](https://developer.spotify.com) | Knowing what is playing and at which second | Spotify is a trademark of Spotify AB. Each person registers their own Spotify app (see below) and accepts its terms |

The home-screen icons (`icon-*.png`) are provisional and will be replaced by an original one. The history icon in the bottom
bar is a vector drawing recreated from an image supplied by the author: if that image comes from an icon library, its
attribution must be added here and its license checked.

## Use your own copy

1. Fork or download the repository and upload it to your own GitHub account (it must be **public** to use GitHub Pages for free).
2. In *Settings → Pages*, choose *Deploy from a branch* → `main` → `/ (root)`.
3. Open the address in Safari and use *Share → Add to Home Screen*.
4. **Spotify (optional):** at [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard) create an app,
   register your copy's address as the *Redirect URI* (with the trailing slash; it is shown in *Settings → Spotify*) and paste its
   *Client ID* into the app. In development mode Spotify requires the app owner to have **Premium** and limits the number of users.
   The Client ID is not secret and is **not included** in the code: everyone uses their own.

## Structure

| File | What it is for |
|---|---|
| `index.html` | Screens (HTML) and the list of scripts to load, **in order** |
| `style.css` | All the design. Colors, corner radii and fonts are at the top (section 1) |
| `js/` | The logic, split by topic (see below) |
| `furi-worker.js` | Computes furigana in the background (Web Worker + kuromoji) |
| `sw.js` | Service worker: offline use and updates |
| `manifest.webmanifest`, `icon-*.png` | Data needed to install the app |
| `tests/` | Automated tests (`node tests/run.js`) |
| `LICENSE` | MIT license of the code |
| `README.md`, `README.es.md` | This document, in English and Spanish |

### The files in `js/`

They load in this order and **share the same variables** (they are not modules): a file can use at startup what the
previous ones defined, and what any file defined inside functions.

| File | Contents |
|---|---|
| `00-core.js` | Utilities (`$`, `esc`), storage (localStorage + IndexedDB), saved settings, shared state |
| `10-i18n.js` | Spanish and English texts (`I18N`), `tr()`, `applyLang()` |
| `20-theme.js` | Light/dark theme, custom colors, lyrics font |
| `30-furigana.js` | Communication with the worker, per-word ruby, reading cache |
| `40-lyrics-api.js` | LRCLIB search, LRC format parsing |
| `50-navigation.js`, `51-search.js`, `52-favorites.js` | Tabs, search, favorites |
| `60-song-view.js` | Song screen |
| `70-karaoke.js` | Timer-based karaoke, restart, remembered position |
| `75-word-menu.js` | Word menu: change furigana, meaning (Jotoba) |
| `80-history.js` | History (last 30) |
| `82-backup.js` | Storage migration, backup, space used |
| `85-spotify.js` | Login (PKCE), "now playing", sync, song-change notice |
| `90-settings.js` | Settings and submenus |
| `92-paste-and-clear.js` | Search box clear (X) button, paste lyrics |
| `95-device.js` | iPhone specifics: rotation, zoom lock |
| `99-start.js` | Startup |

## Publishing changes

1. Upload the changed files to GitHub (Add file → Upload files, **dragging the whole `js/` folder**).
2. Wait 1–2 minutes, then close and reopen the app. The corner of the Search screen shows the version number (`vNN`).
3. **Every file in `js/` must be uploaded**: if one is missing, the service worker does not install and the app does not start.

When **adding a new file** you must: link it in `index.html` (in the right order), add it to `SHELL` in `sw.js`, and bump the
cache version in `sw.js` (`kashi-vN`). The test `tests/smoke.test.js` warns if you forget any.
When **changing anything visible**, also bump the version number in `index.html` (`id="ver"`).

## Tests

```
node tests/run.js          # all of them (needs Node 20 or newer)
node tests/spotify.test.js # a single one
```

They simulate a browser (`tests/harness.js`) and load the same files as `index.html`. They cover: startup and
translations, karaoke, furigana and lyrics, theme and settings, storage (migration, errors, backup), history and backup,
and Spotify (login, errors, sync). **They do not test the look** or a real iPhone: that has to be checked on the phone.

## Data and privacy

- **IndexedDB** (`kashi`): favorites (with their computed furigana and corrections) and history.
- **localStorage**: settings (`kashi.prefs`), per-song Spotify timing (`kashi.spoff`), Spotify session (`kashi.spotify`).
- The **backup** exports favorites, history, settings and Spotify timing. It does **not** export the Spotify session.
- Nothing leaves the phone except requests to LRCLIB (lyrics), Jotoba (meanings), Spotify (what is playing) and the
  jsDelivr CDN (furigana dictionary).

## Coding rules

- Every visible text goes through `tr('key')` and is added in **Spanish and English** in `js/10-i18n.js` (the tests enforce it).
- A failed save must never be silent: `save()` returns `true/false` and notifies with `toast()`.
- New styles use the variables in `style.css` (section 1), not loose colors.
- A repeated request (for example to Spotify) must never be able to loop: on a persistent error it stops.

## Known limits

- Spotify in development mode requires the app owner to have **Premium** and limits it to 5 users.
- Furigana uses kuromoji (an old dictionary): it fails with names and poetic readings, which is why it can be corrected word by word.
- LRCLIB is community-driven: its J-pop catalog has gaps (that is what "Paste lyrics" is for).
