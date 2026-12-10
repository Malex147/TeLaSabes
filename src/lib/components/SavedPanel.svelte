<!-- Canciones guardadas: filtrar, jugar, quitar una o borrarlas todas. -->
<script lang="ts">
  import type { Song } from '../core'
  import { saved } from '../library/library.svelte'
  import { filterList } from '../library/songList'
  import SongList from './SongList.svelte'

  interface Props {
    onselect: (song: Song) => void
  }
  let { onselect }: Props = $props()

  let filter = $state('')
  const visible = $derived(filterList(saved.items, filter))

  function clearAll() {
    if (confirm(`¿Borrar las ${saved.items.length} canciones guardadas? No se puede deshacer.`)) saved.clear()
  }
</script>

{#if saved.items.length === 0}
  <p class="py-6 text-center text-sm text-graphite">
    Aún no tienes canciones guardadas. Durante una partida, pulsa la estrella para guardar la canción.
  </p>
{:else}
  <div class="space-y-4">
    <div class="flex gap-2">
      <input
        bind:value={filter}
        type="text"
        placeholder="Filtrar por título o artista…"
        aria-label="Filtrar guardadas"
        class="min-w-0 flex-1 border-2 px-3 py-2 text-sm font-bold"
      />
      <button
        type="button"
        class="tactile-btn shrink-0 bg-rose-200 px-3 py-2 text-xs font-bold text-[#161514] uppercase"
        onclick={clearAll}
      >
        Borrar todas
      </button>
    </div>

    {#if visible.length > 0}
      <SongList
        songs={visible}
        onplay={onselect}
        onremove={(s) => saved.remove(s.id)}
        removeLabel="Quitar de guardadas"
      />
    {:else}
      <p class="font-mono text-xs text-graphite">Ninguna guardada coincide con "{filter}".</p>
    {/if}
  </div>
{/if}
