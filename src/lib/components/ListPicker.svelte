<!-- Elegir una de tus listas para la canción aleatoria, y crearlas, editarlas o borrarlas. -->
<script lang="ts">
  import PencilSimpleIcon from 'phosphor-svelte/lib/PencilSimpleIcon'
  import PlusIcon from 'phosphor-svelte/lib/PlusIcon'
  import TrashIcon from 'phosphor-svelte/lib/TrashIcon'
  import { playlists } from '../playlists/playlists.svelte'
  import { settings } from '../settings/settings.svelte'
  import PlaylistDialog from './PlaylistDialog.svelte'

  let dialog = $state<PlaylistDialog>()
  const current = $derived(playlists.get(settings.randomList))

  // Si la elegida ya no existe (se ha borrado), se elige la primera que haya
  $effect(() => {
    if (!current && playlists.items.length > 0) settings.randomList = playlists.items[0].id
  })

  function remove() {
    if (!current) return
    if (!confirm(`¿Borrar la lista «${current.name}»? No se puede deshacer.`)) return
    playlists.remove(current.id)
    settings.randomList = playlists.items[0]?.id ?? null
  }
</script>

{#if playlists.items.length === 0}
  <div class="space-y-3 border-2 border-dashed border-ink/40 p-4">
    <p class="text-sm">
      Pega las canciones de una playlist (de Spotify o de donde sea) y juega al azar solo con ellas.
    </p>
    <button
      type="button"
      class="tactile-btn flex items-center gap-2 bg-cream px-3 py-2 text-xs font-bold uppercase"
      onclick={() => dialog?.open()}
    >
      <PlusIcon size={16} /> Crear lista
    </button>
  </div>
{:else}
  <div class="flex flex-wrap items-end gap-2">
    <!-- En el móvil, el desplegable ocupa toda la fila y los botones van debajo -->
    <label class="w-full min-w-0 space-y-1 sm:w-auto sm:flex-1">
      <span class="block font-mono text-[11px] font-bold uppercase">Lista</span>
      <select bind:value={settings.randomList} class="w-full border-2 px-3 py-2 text-sm font-bold">
        {#each playlists.items as p (p.id)}
          <option value={p.id}>{p.name} ({p.songs.length})</option>
        {/each}
      </select>
    </label>
    <div class="flex gap-2">
      <button
        type="button"
        class="tactile-btn flex h-10 w-10 items-center justify-center bg-cream"
        title="Nueva lista"
        aria-label="Nueva lista"
        onclick={() => dialog?.open()}
      >
        <PlusIcon size={18} />
      </button>
      <button
        type="button"
        class="tactile-btn flex h-10 w-10 items-center justify-center bg-cream"
        title="Editar lista"
        aria-label="Editar lista {current?.name ?? ''}"
        disabled={!current}
        onclick={() => dialog?.open(current)}
      >
        <PencilSimpleIcon size={18} />
      </button>
      <button
        type="button"
        class="tactile-btn flex h-10 w-10 items-center justify-center bg-cream hover:text-stamp-crimson"
        title="Borrar lista"
        aria-label="Borrar lista {current?.name ?? ''}"
        disabled={!current}
        onclick={remove}
      >
        <TrashIcon size={18} />
      </button>
    </div>
  </div>
{/if}

<PlaylistDialog bind:this={dialog} />
