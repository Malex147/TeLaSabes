<!--
  Campo para responder qué canción es. Sugiere canciones de iTunes mientras
  se escribe: elegir una manda título y artista. Enter sin ninguna marcada
  manda solo lo escrito (por si la canción no está en iTunes).
  Si se le pasa `songs` (las canciones de un artista), sugiere solo de esa
  lista, sin buscar en internet.
-->
<script lang="ts">
  import { normalizeWord } from '../core'
  import { matchSongs } from '../random/tracks'
  import { searchItunes, type ItunesTrack } from '../services/itunes'

  interface Props {
    disabled?: boolean
    /** Si se da, las sugerencias salen solo de aquí (p. ej. las canciones de un artista) */
    songs?: ItunesTrack[] | null
    onanswer: (answer: { title: string; artist?: string }) => void
  }
  let { disabled = false, songs = null, onanswer }: Props = $props()

  let query = $state('')
  let suggestions = $state<ItunesTrack[]>([])
  /** Sugerencia marcada con las flechas (-1 = ninguna) */
  let active = $state(-1)
  let input: HTMLInputElement

  $effect(() => {
    const text = query.trim()
    active = -1
    // Con la lista del artista se filtra aquí mismo, al instante
    if (songs) {
      suggestions = matchSongs(songs, text)
      return
    }
    // Si no, igual que en ArtistPicker: buscar en iTunes cuando se deja de escribir 300 ms
    if (text.length < 2) {
      suggestions = []
      return
    }
    let cancelled = false
    const timer = setTimeout(async () => {
      const found = await searchItunes(text.toLowerCase())
      if (!cancelled) suggestions = unique(found).slice(0, 6)
    }, 300)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  })

  /** Sin repetir la misma canción de distintos discos */
  function unique(tracks: ItunesTrack[]): ItunesTrack[] {
    const seen = new Set<string>()
    return tracks.filter((t) => {
      const key = normalizeWord(t.title) + '|' + normalizeWord(t.artist)
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
  }

  function send(answer: { title: string; artist?: string }) {
    onanswer(answer)
    query = ''
    suggestions = []
    input.focus()
  }

  function handleKeydown(event: KeyboardEvent) {
    if (event.key === 'ArrowDown' && suggestions.length > 0) {
      event.preventDefault()
      active = (active + 1) % suggestions.length
    } else if (event.key === 'ArrowUp' && suggestions.length > 0) {
      event.preventDefault()
      active = active <= 0 ? suggestions.length - 1 : active - 1
    } else if (event.key === 'Escape') {
      suggestions = []
    } else if (event.key === 'Enter') {
      event.preventDefault()
      const chosen = suggestions[active]
      if (chosen) send({ title: chosen.title, artist: chosen.artist })
      else if (query.trim()) send({ title: query.trim() })
    }
  }

  export function focus() {
    input?.focus()
  }
</script>

<div class="relative">
  <input
    bind:this={input}
    bind:value={query}
    onkeydown={handleKeydown}
    {disabled}
    type="text"
    autocomplete="off"
    spellcheck="false"
    placeholder="¿Qué canción es? Escribe el título…"
    role="combobox"
    aria-expanded={suggestions.length > 0}
    aria-controls="song-suggestions"
    aria-activedescendant={active >= 0 ? `song-suggestion-${active}` : undefined}
    class="w-full border-2 px-3 py-2.5 text-sm font-bold disabled:opacity-60 sm:text-base"
  />

  {#if suggestions.length > 0 && !disabled}
    <ul
      id="song-suggestions"
      role="listbox"
      class="absolute inset-x-0 top-full z-20 mt-1 border-2 border-ink bg-paper shadow-[4px_4px_0_var(--shadow-ink)]"
    >
      {#each suggestions as s, i (s.title + s.artist)}
        <li id="song-suggestion-{i}" role="option" aria-selected={i === active}>
          <!-- onmousedown en vez de onclick: así se elige antes de que el campo pierda el foco -->
          <button
            type="button"
            tabindex="-1"
            class={['flex w-full items-center gap-3 px-3 py-2 text-left', i === active ? 'bg-aged' : 'hover:bg-aged']}
            onmousedown={(e) => {
              e.preventDefault()
              send({ title: s.title, artist: s.artist })
            }}
          >
            {#if s.cover}
              <img src={s.cover} alt="" class="h-8 w-8 shrink-0 border border-ink object-cover" loading="lazy" />
            {/if}
            <span class="min-w-0">
              <span class="block truncate text-sm font-bold">{s.title}</span>
              <span class="block truncate font-mono text-[11px] text-graphite">{s.artist}</span>
            </span>
          </button>
        </li>
      {/each}
    </ul>
  {/if}
</div>
