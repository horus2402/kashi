/* js/10-i18n.js
   Textos en español e inglés, función tr() y aplicación del idioma. */
'use strict';

/* ---------- idioma ---------- */
const I18N = {
  es: {
    ph_search:'Canción o artista', clear_search:'Borrar búsqueda', btn_search:'Buscar', paste_manual:'Pegar letra manualmente',
    hint_search:'Escribe el nombre de una canción, en japonés o en romaji. Para resultados más precisos agrega el artista.',
    fav_title:'Favoritas', tab_search:'Buscar', tab_favs:'Favoritas', tab_settings:'Ajustes',
    paste_title:'Pegar letra', paste_sub:'Cópiala de donde quieras', ph_title:'Título', ph_artist:'Artista (opcional)',
    lk_uta:'Buscar en Uta-Net', lk_jl:'Buscar en J-Lyric', lk_google:'Buscar en Google', clip:'Pegar del portapapeles',
    ph_lyrics:'Pega aquí la letra en japonés', open_furi:'Abrir con furigana', cancel:'Cancelar', back:'Volver',
    fav_add:'Guardar en favoritas', fav_remove:'Quitar de favoritas', play:'Iniciar', pause:'Pausar', restart:'Reiniciar',
    earlier:'Más pronto', later:'Más tarde', earlier_a:'Resaltar más pronto', later_a:'Resaltar más tarde',
    smaller:'Letra más pequeña', bigger:'Letra más grande', close:'Cerrar',
    w_edit:'Cambiar furigana', w_mean:'Significado', ph_reading:'Lectura en hiragana', save:'Guardar', auto:'Volver a automático',
    w_hint:'Escribe la lectura completa de la palabra, incluyendo la parte en kana (por ejemplo: たべ). Se aplica a todas las veces que aparece en esta canción.',
    w_kana_only:'Usa solo hiragana o katakana.', searching_word:'Buscando «{w}»…', not_found_word:'No encontré esa palabra en el diccionario.',
    dict_fail:'No se pudo consultar el diccionario.', open_jisho:'Abrir en Jisho',
    searching:'Buscando…',
    no_results:'No encontré letras para esa búsqueda. Prueba con el título en japonés, o con romaji más el artista. También puedes buscarla en otro sitio, copiar la letra y pegarla aquí.',
    net_fail:'No se pudo conectar con el servicio de letras. Revisa tu conexión e inténtalo de nuevo.',
    no_favs:'Aún no tienes favoritas. Abre una canción y toca el corazón para guardarla; se queda disponible sin conexión.',
    no_sync_note:'Esta letra no trae tiempos, así que no hay modo karaoke.',
    prep_furi:'Preparando furigana en segundo plano. Ya puedes leer la letra.',
    furi_fail:'No se pudo cargar el diccionario de furigana. Revisa tu conexión.',
    clip_empty:'El portapapeles está vacío. Copia primero la letra.',
    clip_fail:'No se pudo leer el portapapeles. Mantén presionado el cuadro de abajo y elige Pegar.',
    no_title:'Sin título', pasted_artist:'Letra pegada',
    sp_help:'Conecta tu cuenta de Spotify para que Kashi sepa qué canción suena y en qué segundo va. En el panel de Spotify registra la Redirect URI de abajo tal cual, y pega aquí tu Client ID.',
    sp_clientid:'Client ID', sp_ph:'Pega aquí tu Client ID', sp_redirect:'Redirect URI (cópiala tal cual en Spotify)', sp_copy:'Copiar', sp_copied:'Copiada.',
    sp_on:'Conectado', sp_off:'No conectado', sp_connect:'Conectar', sp_disc:'Desconectar', sp_now:'Suena ahora',
    sp_nothing:'No hay nada sonando en Spotify.', sp_notrack:'Spotify está reproduciendo algo que no es una canción.',
    sp_playing:'reproduciendo', sp_paused:'en pausa',
    sp_err_cid:'Primero pega tu Client ID.', sp_err_denied:'Spotify canceló o rechazó la conexión.',
    sp_err_state:'La respuesta de Spotify no coincide con la solicitud. Intenta conectar de nuevo.',
    sp_err_token:'No se pudo completar la conexión con Spotify.', sp_err_auth:'La sesión con Spotify venció. Conecta de nuevo.',
    sp_err_403:'Spotify rechazó el acceso (403). Revisa que tu cuenta esté autorizada en el panel de la app, en User Management.',
    sp_err_429:'Spotify pidió esperar un momento (demasiadas consultas).', sp_err_net:'No se pudo consultar a Spotify. Revisa tu conexión.',
    sp_nowbtn:'Lo que suena', sp_bar:'Ahora suena: {t}', sp_open:'Abrir letra', sp_nolyrics:'No encontré la letra de esa canción.',
    tab_history:'Historial', hist_title:'Historial', no_hist:'Aún no has abierto ninguna canción. Las que abras aparecerán aquí.', hist_clear:'Borrar historial',
    bk_title:'Copia de seguridad', bk_help:'Guarda en un archivo tus favoritas (con su furigana y correcciones), el historial y tus ajustes. Spotify no se incluye: tendrías que volver a conectarlo.',
    bk_export:'Exportar copia', bk_import:'Importar copia', bk_exported:'Copia lista.', bk_bad:'Ese archivo no parece una copia de Kashi.',
    bk_summary:'El archivo trae {f} favoritas y {h} recientes.', bk_merge:'Combinar', bk_replace:'Reemplazar todo', bk_cancel:'Cancelar',
    bk_hint:'Combinar agrega las canciones del archivo sin tocar tus ajustes. Reemplazar deja todo igual que la copia.',
    db_full:'No se pudo guardar. Es posible que el almacenamiento del teléfono esté lleno; haz una copia de seguridad.',
    db_fallback:'El almacenamiento grande no está disponible; se usará uno más pequeño. Haz copias de seguridad con frecuencia.',
    bk_storage:'Espacio usado: {u} de {q}.', bk_persist_yes:'Tus datos están protegidos contra el borrado automático.',
    bk_persist_no:'iOS podría borrar estos datos si necesita espacio. Haz copias de seguridad.', bk_fail:'No se pudo importar la copia: no hay espacio suficiente.',
    settings:'Ajustes', language:'Idioma', appearance:'Apariencia', theme:'Tema', theme_auto:'Automático', theme_dark:'Oscuro', theme_light:'Claro',
    colors:'Colores', lyrics_style:'Letra', c_bg:'Fondo', c_surf:'Barras y tarjetas', c_line:'Líneas', c_ink:'Texto', c_dim:'Texto secundario', c_hot:'Acento',
    colors_for:'Editando los colores del tema {t}.', reset_colors:'Restaurar colores', size:'Tamaño', spacing:'Espacio entre líneas', font:'Fuente'
  },
  en: {
    ph_search:'Song or artist', clear_search:'Clear search', btn_search:'Search', paste_manual:'Paste lyrics manually',
    hint_search:'Type a song name, in Japanese or romaji. Add the artist for more precise results.',
    fav_title:'Favorites', tab_search:'Search', tab_favs:'Favorites', tab_settings:'Settings',
    paste_title:'Paste lyrics', paste_sub:'Copy them from anywhere', ph_title:'Title', ph_artist:'Artist (optional)',
    lk_uta:'Search on Uta-Net', lk_jl:'Search on J-Lyric', lk_google:'Search on Google', clip:'Paste from clipboard',
    ph_lyrics:'Paste the Japanese lyrics here', open_furi:'Open with furigana', cancel:'Cancel', back:'Back',
    fav_add:'Save to favorites', fav_remove:'Remove from favorites', play:'Start', pause:'Pause', restart:'Restart',
    earlier:'Earlier', later:'Later', earlier_a:'Highlight earlier', later_a:'Highlight later',
    smaller:'Smaller lyrics', bigger:'Larger lyrics', close:'Close',
    w_edit:'Edit furigana', w_mean:'Meaning', ph_reading:'Reading in hiragana', save:'Save', auto:'Back to automatic',
    w_hint:'Type the full reading of the word, including the kana part (for example: たべ). It applies to every time the word appears in this song.',
    w_kana_only:'Use hiragana or katakana only.', searching_word:'Looking up “{w}”…', not_found_word:'I could not find that word in the dictionary.',
    dict_fail:'The dictionary could not be reached.', open_jisho:'Open in Jisho',
    searching:'Searching…',
    no_results:'No lyrics found for that search. Try the title in Japanese, or romaji plus the artist. You can also look for it on another site, copy the lyrics and paste them here.',
    net_fail:'Could not reach the lyrics service. Check your connection and try again.',
    no_favs:'You have no favorites yet. Open a song and tap the heart to save it; it stays available offline.',
    no_sync_note:'These lyrics have no timing, so there is no karaoke mode.',
    prep_furi:'Preparing furigana in the background. You can already read the lyrics.',
    furi_fail:'Could not load the furigana dictionary. Check your connection.',
    clip_empty:'The clipboard is empty. Copy the lyrics first.',
    clip_fail:'Could not read the clipboard. Press and hold the box below and choose Paste.',
    no_title:'Untitled', pasted_artist:'Pasted lyrics',
    sp_help:'Connect your Spotify account so Kashi knows which song is playing and where it is. In the Spotify dashboard, register the Redirect URI below exactly as shown, and paste your Client ID here.',
    sp_clientid:'Client ID', sp_ph:'Paste your Client ID here', sp_redirect:'Redirect URI (copy it exactly into Spotify)', sp_copy:'Copy', sp_copied:'Copied.',
    sp_on:'Connected', sp_off:'Not connected', sp_connect:'Connect', sp_disc:'Disconnect', sp_now:'Now playing',
    sp_nothing:'Nothing is playing on Spotify.', sp_notrack:'Spotify is playing something that is not a song.',
    sp_playing:'playing', sp_paused:'paused',
    sp_err_cid:'Paste your Client ID first.', sp_err_denied:'Spotify cancelled or refused the connection.',
    sp_err_state:'Spotify’s response does not match the request. Try connecting again.',
    sp_err_token:'Could not complete the connection with Spotify.', sp_err_auth:'The Spotify session expired. Connect again.',
    sp_err_403:'Spotify refused access (403). Check that your account is authorized in the app dashboard, under User Management.',
    sp_err_429:'Spotify asked to wait a moment (too many requests).', sp_err_net:'Could not reach Spotify. Check your connection.',
    sp_nowbtn:'Now playing', sp_bar:'Now playing: {t}', sp_open:'Open lyrics', sp_nolyrics:'I could not find lyrics for that song.',
    tab_history:'History', hist_title:'History', no_hist:'You have not opened any song yet. The ones you open will show up here.', hist_clear:'Clear history',
    bk_title:'Backup', bk_help:'Save your favorites (with their furigana and corrections), history and settings to a file. Spotify is not included: you would have to connect it again.',
    bk_export:'Export backup', bk_import:'Import backup', bk_exported:'Backup ready.', bk_bad:'That file does not look like a Kashi backup.',
    bk_summary:'The file has {f} favorites and {h} recent songs.', bk_merge:'Merge', bk_replace:'Replace everything', bk_cancel:'Cancel',
    bk_hint:'Merge adds the songs from the file without touching your settings. Replace makes everything match the backup.',
    db_full:'Could not save. The phone storage may be full; make a backup.',
    db_fallback:'Large storage is not available; a smaller one will be used. Make backups often.',
    bk_storage:'Space used: {u} of {q}.', bk_persist_yes:'Your data is protected from automatic deletion.',
    bk_persist_no:'iOS may delete this data if it needs space. Make backups.', bk_fail:'Could not import the backup: not enough space.',
    settings:'Settings', language:'Language', appearance:'Appearance', theme:'Theme', theme_auto:'Automatic', theme_dark:'Dark', theme_light:'Light',
    colors:'Colors', lyrics_style:'Lyrics', c_bg:'Background', c_surf:'Bars and cards', c_line:'Lines', c_ink:'Text', c_dim:'Secondary text', c_hot:'Accent',
    colors_for:'Editing the colors of the {t} theme.', reset_colors:'Reset colors', size:'Size', spacing:'Line spacing', font:'Font'
  }
};
const tr = (k, v) => {
  let str = (I18N[prefs.lang] && I18N[prefs.lang][k]) || I18N.es[k] || k;
  if (v) for (const x in v) str = str.replace('{' + x + '}', v[x]);
  return str;
};
function applyLang() {
  document.documentElement.lang = prefs.lang;
  document.querySelectorAll('[data-t]').forEach(el => { el.textContent = tr(el.dataset.t); });
  document.querySelectorAll('[data-tph]').forEach(el => { el.placeholder = tr(el.dataset.tph); });
  document.querySelectorAll('[data-ta]').forEach(el => { el.setAttribute('aria-label', tr(el.dataset.ta)); });
  if (song) paintFav();
  if (!$('#v-favs').hidden) renderFavs();
  if (!$('#v-settings').hidden) renderSettings();
}
