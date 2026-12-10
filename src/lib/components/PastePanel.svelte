<!--
  Pegar una letra a mano (copiada de Genius o de donde sea). Muestra en vivo
  cuántas palabras tendrá la partida y cuántas etiquetas se van a quitar.
-->
<script lang="ts">
  import ArrowUpRightIcon from 'phosphor-svelte/lib/ArrowUpRightIcon'
  import { cleanLyrics, parseLyrics, type Song } from '../core'
  import { saved } from '../library/library.svelte'

  interface Props {
    /** Datos con los que empezar (p. ej. la canción que no encontró el buscador) */
    initial?: { title: string; artist: string; cover: string }
    onselect: (song: Song) => void
  }
  let { initial = { title: '', artist: '', cover: '' }, onselect }: Props = $props()

  // svelte-ignore state_referenced_locally
  let title = $state(initial.title)
  // svelte-ignore state_referenced_locally
  let artist = $state(initial.artist)
  let lyrics = $state('')
  let save = $state(true)

  // Se recalcula al escribir en el cuadro de texto
  const preview = $derived.by(() => {
    const { text, removed } = cleanLyrics(lyrics)
    return { words: parseLyrics(text).words.length, removed }
  })

  const geniusUrl = $derived(`https://genius.com/search?q=${encodeURIComponent(`${artist} ${title}`.trim())}`)

  function submit(e: SubmitEvent) {
    e.preventDefault()
    if (preview.words === 0) return
    const song: Song = {
      title: title.trim() || 'Sin título',
      artist: artist.trim() || 'Artista desconocido',
      cover: initial.cover,
      lyrics: cleanLyrics(lyrics).text,
    }
    if (save) saved.add(song)
    onselect(song)
  }
</script>

<form class="space-y-4" onsubmit={submit}>
  <div class="grid gap-3 sm:grid-cols-2">
    <label class="space-y-1">
      <span class="block font-mono text-[11px] font-bold uppercase">Título</span>
      <input
        bind:value={title}
        type="text"
        placeholder="Nombre de la canción"
        class="w-full border-2 px-3 py-2 text-sm font-bold"
      />
    </label>
    <label class="space-y-1">
      <span class="block font-mono text-[11px] font-bold uppercase">Artista</span>
      <input
        bind:value={artist}
        type="text"
        placeholder="Quién la canta"
        class="w-full border-2 px-3 py-2 text-sm font-bold"
      />
    </label>
  </div>

  <div class="space-y-1">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <label for="paste-lyrics" class="font-mono text-[11px] font-bold uppercase">Letra</label>
      <a
        href={geniusUrl}
        target="_blank"
        rel="noopener noreferrer"
        class="font-mono text-[11px] font-bold text-signal underline-offset-2 hover:underline"
      >
        Buscarla en Genius <ArrowUpRightIcon class="inline align-[-1px]" />
      </a>
    </div>
    <textarea
      id="paste-lyrics"
      bind:value={lyrics}
      rows="10"
      placeholder="Pega aquí la letra completa. Las etiquetas tipo [Estribillo] o (x2) se quitan solas."
      class="w-full border-2 p-3 font-mono text-xs leading-relaxed sm:text-sm"></textarea>
  </div>

  <div class="flex flex-wrap items-center justify-between gap-3">
    <label class="flex cursor-pointer items-center gap-2 text-xs font-bold select-none">
      <input type="checkbox" bind:checked={save} class="h-4 w-4 accent-signal" />
      Guardar en Guardadas
    </label>
    <p class="ml-auto font-mono text-xs text-graphite">
      {#if preview.words > 0}
        {preview.words} palabras{preview.removed > 0 ? ` · ${preview.removed} etiquetas quitadas` : ''}
      {:else}
        Aún no hay letra.
      {/if}
    </p>
    <button
      type="submit"
      class="tactile-btn bg-signal px-5 py-2.5 text-xs font-extrabold tracking-wider text-[#faf6ee] uppercase"
      disabled={preview.words === 0}
    >
      Jugar
    </button>
  </div>
</form>
