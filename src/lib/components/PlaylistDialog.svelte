<!--
  Ventana para crear o editar una lista: un nombre y las canciones pegadas.
  Mientras se escribe, enseña cuántas ha entendido, un par de ejemplos (para
  ver si artista y canción están bien puestos) y las líneas que no entiende.
  Explica cómo sacar una playlist de Spotify a un archivo de texto, y ese
  archivo se puede cargar directamente.
-->
<script lang="ts">
  import ArrowSquareOutIcon from 'phosphor-svelte/lib/ArrowSquareOutIcon'
  import ArrowsLeftRightIcon from 'phosphor-svelte/lib/ArrowsLeftRightIcon'
  import FileArrowUpIcon from 'phosphor-svelte/lib/FileArrowUpIcon'
  import XIcon from 'phosphor-svelte/lib/XIcon'
  import { MAX_SONGS, parsePlaylist, playlistToText, type Playlist } from '../playlists/playlist'
  import { playlists } from '../playlists/playlists.svelte'
  import { openDialog } from '../router/router.svelte'
  import { settings } from '../settings/settings.svelte'

  let dialog: HTMLDialogElement
  /** La lista que se edita (null si es nueva) */
  let editing = $state<Playlist | null>(null)
  let name = $state('')
  let text = $state('')
  /** Para listas escritas al revés: "Canción - Artista" */
  let reversed = $state(false)
  let fileInput: HTMLInputElement
  let fileError = $state('')
  /** La guía de Spotify empieza abierta al crear una lista: es cuando más falta hace */
  let guideOpen = $state(false)

  /** Exportador gratuito de playlists públicas de Spotify, sin iniciar sesión */
  const EXPORTER_URL = 'https://www.chosic.com/spotify-playlist-exporter/'

  /** Carga un .txt o .csv descargado: su contenido va al cuadro de texto, como si se hubiera pegado */
  async function loadFile(e: Event & { currentTarget: HTMLInputElement }) {
    const file = e.currentTarget.files?.[0]
    e.currentTarget.value = '' // para poder volver a elegir el mismo archivo
    if (!file) return
    fileError = ''
    if (file.size > 2_000_000) {
      fileError = 'Ese archivo es demasiado grande para ser una lista de canciones.'
      return
    }
    text = await file.text()
    reversed = false
    // Sin nombre todavía: el del archivo ("Verano 2025.txt" → "Verano 2025")
    if (!name.trim()) name = file.name.replace(/\.[^.]+$/, '').slice(0, 60)
  }

  const parsed = $derived(parsePlaylist(text))
  const songs = $derived(reversed ? parsed.songs.map((s) => ({ title: s.artist, artist: s.title })) : parsed.songs)
  const canSave = $derived(name.trim().length > 0 && songs.length > 0)

  export function open(playlist: Playlist | null = null) {
    editing = playlist
    name = playlist?.name ?? ''
    text = playlist ? playlistToText(playlist.songs) : ''
    reversed = false
    fileError = ''
    guideOpen = !playlist
    openDialog(dialog) // el botón atrás la cierra
  }

  function save(e: SubmitEvent) {
    e.preventDefault()
    if (!canSave) return
    const snapshot = $state.snapshot(songs)
    if (editing) {
      playlists.update(editing.id, name.trim(), snapshot)
    } else {
      // La recién creada queda elegida para jugar
      settings.randomList = playlists.add(name.trim(), snapshot)
      settings.randomMode = 'list'
    }
    dialog.close()
  }
</script>

<dialog
  bind:this={dialog}
  class="tactile-card m-auto w-[min(36rem,calc(100%-2rem))] p-5 text-ink backdrop:bg-[#161514]/70"
  aria-labelledby="playlist-title"
>
  <form class="space-y-4" onsubmit={save}>
    <div class="flex items-center justify-between border-b-2 border-ink pb-3">
      <h3 id="playlist-title" class="font-display text-lg font-black italic">
        {editing ? 'Editar lista' : 'Nueva lista'}
      </h3>
      <button
        type="button"
        class="border-2 border-ink bg-aged px-2 py-1 font-mono text-xs font-bold hover:bg-ink hover:text-cream"
        aria-label="Cerrar"
        onclick={() => dialog.close()}
      >
        <XIcon />
      </button>
    </div>

    <label class="block space-y-1">
      <span class="block font-mono text-[11px] font-bold uppercase">Nombre</span>
      <input
        bind:value={name}
        type="text"
        maxlength="60"
        placeholder="Mi playlist de verano"
        class="w-full border-2 px-3 py-2 text-sm font-bold"
      />
    </label>

    <div class="space-y-1">
      <div class="flex items-end justify-between gap-2">
        <label for="playlist-songs" class="font-mono text-[11px] font-bold uppercase">Canciones</label>
        <button
          type="button"
          class="tactile-btn flex items-center gap-1.5 bg-cream px-2.5 py-1 text-[11px] font-bold uppercase"
          onclick={() => fileInput.click()}
        >
          <FileArrowUpIcon size={14} /> Cargar archivo
        </button>
        <input
          bind:this={fileInput}
          type="file"
          accept=".txt,.csv,.tsv,text/plain,text/csv"
          class="hidden"
          onchange={loadFile}
        />
      </div>
      <textarea
        id="playlist-songs"
        bind:value={text}
        rows="9"
        placeholder={'Una por línea, así:\nExtremoduro - Salir\nEstopa - La Raja de Tu Falda\nQuevedo - Columbia'}
        class="w-full border-2 p-3 font-mono text-xs leading-relaxed sm:text-sm"></textarea>
      {#if fileError}<p class="text-xs font-bold text-stamp-crimson">{fileError}</p>{/if}
    </div>
    <p class="text-xs text-graphite">
      Una por línea, <strong>Artista - Canción</strong>. También vale una tabla con columnas de título y artista (un CSV
      o copiada de una hoja de cálculo).
    </p>

    <details class="border-2 border-ink/40 text-xs" bind:open={guideOpen}>
      <summary class="cursor-pointer px-3 py-2 font-bold">¿Tu playlist está en Spotify? Sácala así</summary>
      <ol class="list-decimal space-y-1.5 border-t-2 border-ink/20 py-2.5 pr-3 pl-8">
        <li>
          En Spotify, abre la playlist y pulsa <strong>···</strong> → <strong>Compartir</strong> →
          <strong>Copiar enlace</strong>. Tiene que ser pública.
        </li>
        <li>
          Abre el
          <a
            href={EXPORTER_URL}
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-0.5 font-bold text-signal underline underline-offset-2"
          >
            exportador de playlists de Chosic <ArrowSquareOutIcon size={12} />
          </a>
          (gratis, sin registrarte), pega el enlace, pulsa <strong>Start</strong> y descarga la lista en
          <strong>TXT</strong>: ya viene como «Artista - Canción».
        </li>
        <li>
          Vuelve aquí y pulsa <strong>Cargar archivo</strong> (o abre el archivo y pega su contenido).
        </li>
      </ol>
    </details>

    {#if text.trim()}
      <div class="space-y-2 border-2 border-ink bg-aged p-3 text-xs" aria-live="polite">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <p class="font-bold">
            {songs.length === 1 ? '1 canción' : `${songs.length} canciones`}
            {#if songs.length >= MAX_SONGS}(el máximo){/if}
          </p>
          {#if songs.length > 0}
            <button
              type="button"
              class="tactile-btn flex items-center gap-1.5 bg-cream px-2.5 py-1 text-[11px] font-bold uppercase"
              aria-pressed={reversed}
              title="Para listas de otras fuentes que van «Canción - Artista»"
              onclick={() => (reversed = !reversed)}
            >
              <ArrowsLeftRightIcon size={14} /> Dar la vuelta
            </button>
          {/if}
        </div>
        {#if songs.length > 0}
          <ul class="space-y-0.5 font-mono text-[11px]">
            {#each songs.slice(0, 3) as s, i (i)}
              <li class="truncate">
                <span class="text-graphite">Canción:</span> <strong>{s.title}</strong>
                <span class="text-graphite">· Artista:</span> <strong>{s.artist}</strong>
              </li>
            {/each}
          </ul>
        {/if}
        {#if parsed.skipped.length > 0}
          <details>
            <summary class="cursor-pointer font-bold text-stamp-crimson">
              {parsed.skipped.length === 1 ? '1 línea no entendida' : `${parsed.skipped.length} líneas no entendidas`}
              (se ignoran)
            </summary>
            <ul class="mt-1 space-y-0.5 font-mono text-[11px] text-graphite">
              {#each parsed.skipped.slice(0, 8) as line, i (i)}
                <li class="truncate">{line}</li>
              {/each}
              {#if parsed.skipped.length > 8}<li>y {parsed.skipped.length - 8} más…</li>{/if}
            </ul>
          </details>
        {/if}
      </div>
    {/if}

    <div class="flex justify-end gap-2.5">
      <button
        type="button"
        class="tactile-btn bg-aged px-4 py-2 text-xs font-bold uppercase"
        onclick={() => dialog.close()}
      >
        Cancelar
      </button>
      <button
        type="submit"
        class="tactile-btn bg-signal px-4 py-2 text-xs font-extrabold text-[#faf6ee] uppercase"
        disabled={!canSave}
      >
        {editing ? 'Guardar cambios' : 'Crear lista'}
      </button>
    </div>
  </form>
</dialog>
