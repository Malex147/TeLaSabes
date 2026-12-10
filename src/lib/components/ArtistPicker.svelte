<!--
  Elegir un artista: se escribe el nombre y aparece una lista de artistas de
  iTunes para escoger el bueno (hay muchos que se llaman parecido, o igual).
  Cada uno lleva la portada de un disco y un par de canciones para distinguirlos.
-->
<script lang="ts">
  import { tick } from 'svelte'
  import { searchArtists, type ItunesArtist } from '../services/itunes'

  interface Props {
    /** Artista elegido; con bind:artist el padre se entera del cambio */
    artist: { id: number; name: string } | null
  }
  let { artist = $bindable() }: Props = $props()

  let query = $state('')
  let results = $state<ItunesArtist[]>([])
  let loading = $state(false)
  let searched = $state(false)
  let input = $state<HTMLInputElement>()

  // Busca cuando se deja de escribir un momento (300 ms), no en cada tecla.
  // El $effect se repite cada vez que cambia `query`; su función de limpieza
  // (el return) cancela la búsqueda pendiente de la tecla anterior.
  $effect(() => {
    const text = query.trim()
    if (text.length < 2) {
      results = []
      searched = false
      return
    }
    let cancelled = false
    const timer = setTimeout(async () => {
      loading = true
      const found = await searchArtists(text.toLowerCase())
      if (cancelled) return // ya se ha escrito otra cosa
      results = found
      loading = false
      searched = true
    }, 300)
    return () => {
      cancelled = true
      clearTimeout(timer)
      loading = false
    }
  })

  function choose(a: ItunesArtist) {
    artist = { id: a.id, name: a.name }
    query = ''
  }

  async function change() {
    artist = null
    // tick() espera a que Svelte actualice la página: así el campo ya existe
    await tick()
    input?.focus()
  }
</script>

{#if artist}
  <div class="flex flex-wrap items-center gap-2">
    <span class="border-2 border-ink bg-cream px-3 py-2 font-display text-sm font-bold italic">{artist.name}</span>
    <button type="button" class="tactile-btn bg-cream px-3 py-2 text-xs font-bold uppercase" onclick={change}>
      Cambiar
    </button>
  </div>
{:else}
  <div class="space-y-2">
    <input
      bind:this={input}
      bind:value={query}
      type="text"
      autocomplete="off"
      placeholder="Nombre del artista o grupo…"
      class="w-full border-2 px-3 py-2 text-sm font-bold"
    />
    {#if loading}
      <p class="font-mono text-xs text-graphite">Buscando…</p>
    {:else if results.length > 0}
      <ul class="border-2 border-ink">
        {#each results as a (a.id)}
          <li class="border-b border-ink/20 last:border-b-0">
            <button
              type="button"
              class="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-aged"
              onclick={() => choose(a)}
            >
              <!-- iTunes no da fotos de artistas: usamos la portada de un disco suyo -->
              {#if a.cover}
                <img src={a.cover} alt="" class="h-10 w-10 shrink-0 border border-ink object-cover" loading="lazy" />
              {:else}
                <span class="h-10 w-10 shrink-0 border border-ink/30 bg-aged"></span>
              {/if}
              <span class="min-w-0 flex-1">
                <span class="flex items-baseline justify-between gap-3">
                  <span class="truncate text-sm font-bold">{a.name}</span>
                  <span class="shrink-0 font-mono text-[11px] text-graphite">{a.genre}</span>
                </span>
                {#if a.songs.length > 0}
                  <span class="block truncate font-mono text-[11px] text-graphite">{a.songs.join(' · ')}</span>
                {/if}
              </span>
            </button>
          </li>
        {/each}
      </ul>
    {:else if searched}
      <p class="font-mono text-xs text-graphite">No he encontrado a nadie con ese nombre.</p>
    {/if}
  </div>
{/if}
