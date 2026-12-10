<!--
  Buscador de canciones. Al elegir un resultado consigue la letra (si no la
  tenía ya) y se la pasa al padre con `onselect`. Si no hay letra, ofrece
  pegarla a mano (`onpaste`).
-->
<script lang="ts">
  import ArrowRightIcon from 'phosphor-svelte/lib/ArrowRightIcon'
  import type { Song } from '../core'
  import { resolveLyrics, searchCatalog, type SearchResult } from '../services/catalog'

  interface Props {
    onselect: (song: Song) => void
    onpaste: (draft: { title: string; artist: string; cover: string }) => void
  }
  let { onselect, onpaste }: Props = $props()

  let query = $state('')
  let results = $state<SearchResult[]>([])
  let searching = $state(false)
  let status = $state('')
  /** Resultado del que estamos buscando la letra ahora mismo */
  let loading = $state<SearchResult | null>(null)
  /** Resultado elegido cuya letra no se ha encontrado */
  let missing = $state<SearchResult | null>(null)

  async function search(e: SubmitEvent) {
    e.preventDefault()
    const q = query.trim()
    if (!q || searching) return

    searching = true
    missing = null
    status = `Buscando "${q}"…`
    results = await searchCatalog(q)
    searching = false
    status = results.length > 0 ? '' : `No he encontrado nada para "${q}".`
  }

  async function choose(result: SearchResult) {
    if (loading) return
    loading = result
    missing = null
    status = ''
    const lyrics = await resolveLyrics(result)
    loading = null

    if (lyrics) {
      onselect({ title: result.title, artist: result.artist, cover: result.cover, preview: result.preview, lyrics })
    } else {
      missing = result
    }
  }
</script>

<div class="space-y-5">
  <form class="flex gap-2" onsubmit={search}>
    <input
      bind:value={query}
      type="text"
      autocomplete="off"
      placeholder="Canción o artista…"
      aria-label="Buscar canción"
      class="min-w-0 flex-1 border-2 px-3 py-2.5 text-sm font-bold sm:text-base"
    />
    <button
      type="submit"
      class="tactile-btn shrink-0 bg-signal px-4 py-2 text-xs font-extrabold tracking-wider text-[#faf6ee] uppercase"
      disabled={searching || !query.trim()}
    >
      {searching ? 'Buscando…' : 'Buscar'}
    </button>
  </form>

  {#if status}
    <p class="font-mono text-xs text-graphite">{status}</p>
  {/if}

  {#if missing}
    {@const m = missing}
    <div class="flex flex-wrap items-center justify-between gap-3 border-2 border-ink bg-aged p-3">
      <p class="text-sm font-medium">No he encontrado la letra de <b>{m.title}</b>.</p>
      <button
        type="button"
        class="tactile-btn bg-cream px-3 py-1.5 text-xs font-bold uppercase"
        onclick={() => onpaste({ title: m.title, artist: m.artist, cover: m.cover })}
      >
        Pegarla a mano <ArrowRightIcon class="inline align-[-1px]" />
      </button>
    </div>
  {/if}

  {#if results.length > 0}
    <ul class="space-y-2">
      {#each results as result (result.artist + result.title)}
        <li>
          <button
            type="button"
            class="group flex w-full items-center justify-between gap-3 border-2 border-ink bg-paper p-2.5 text-left transition hover:bg-aged disabled:opacity-60"
            disabled={loading !== null}
            onclick={() => choose(result)}
          >
            <div class="flex min-w-0 items-center gap-3">
              {#if result.cover}
                <img
                  src={result.cover}
                  alt=""
                  class="h-11 w-11 shrink-0 border-2 border-ink object-cover"
                  loading="lazy"
                />
              {:else}
                <div class="flex h-11 w-11 shrink-0 items-center justify-center border-2 border-ink bg-aged">
                  <div class="h-4 w-4 rounded-full border-2 border-ink bg-signal"></div>
                </div>
              {/if}
              <div class="min-w-0">
                <div class="truncate font-display text-base font-bold italic group-hover:text-signal">
                  {result.title}
                </div>
                <div class="truncate font-mono text-xs text-graphite">{result.artist}</div>
              </div>
            </div>

            <span
              class="shrink-0 bg-ink px-3 py-1.5 font-mono text-xs font-bold text-cream uppercase transition group-hover:bg-signal"
            >
              {loading === result ? 'Cargando…' : 'Jugar'}
            </span>
          </button>
        </li>
      {/each}
    </ul>
  {/if}
</div>
