<!--
  Pantalla "Canciones": de dónde sale la canción a jugar. Buscarla, una al
  azar, una guardada o reciente, o pegar la letra a mano.
-->
<script lang="ts">
  import type { Song } from '../core'
  import { recent, saved } from '../library/library.svelte'
  import PastePanel from './PastePanel.svelte'
  import RandomPanel from './RandomPanel.svelte'
  import SavedPanel from './SavedPanel.svelte'
  import SearchPanel from './SearchPanel.svelte'
  import SongList from './SongList.svelte'

  type Tab = 'search' | 'random' | 'saved' | 'paste'

  interface Props {
    onselect: (song: Song) => void
    /** Pestaña abierta. Con bind:tab, el padre puede leerla y cambiarla */
    tab?: Tab
  }
  // $bindable: esta prop se puede enlazar desde fuera con bind:tab={...}
  let { onselect, tab = $bindable('search') }: Props = $props()

  // $derived para que el contador de guardadas se actualice solo
  const tabs = $derived<{ id: Tab; label: string }[]>([
    { id: 'search', label: 'Buscar' },
    { id: 'random', label: 'Aleatoria' },
    { id: 'saved', label: saved.items.length > 0 ? `Guardadas (${saved.items.length})` : 'Guardadas' },
    { id: 'paste', label: 'Pegar letra' },
  ])

  // Datos para rellenar el formulario de pegar (vienen del buscador)
  let draft = $state({ title: '', artist: '', cover: '' })

  function pasteFor(d: typeof draft) {
    draft = d
    tab = 'paste'
  }
</script>

<section class="tactile-card space-y-5 p-4 sm:p-6">
  <div class="flex flex-wrap gap-2">
    {#each tabs as t (t.id)}
      <button
        type="button"
        class={[
          'tactile-btn px-3.5 py-2 text-xs font-extrabold tracking-wider uppercase',
          tab === t.id ? 'bg-ink text-cream' : 'bg-cream',
        ]}
        onclick={() => (tab = t.id)}
      >
        {t.label}
      </button>
    {/each}
  </div>

  <!-- El buscador se oculta en vez de quitarse, para no perder los resultados -->
  <div class:hidden={tab !== 'search'} class="space-y-6">
    <SearchPanel {onselect} onpaste={pasteFor} />

    {#if recent.items.length > 0}
      <div class="space-y-2 border-t-2 border-ink pt-4">
        <h3 class="font-mono text-[11px] font-bold text-graphite uppercase">Jugadas hace poco</h3>
        <SongList
          songs={recent.items}
          onplay={onselect}
          onremove={(s) => recent.remove(s.id)}
          removeLabel="Quitar de recientes"
        />
      </div>
    {/if}
  </div>

  {#if tab === 'random'}
    <RandomPanel {onselect} />
  {:else if tab === 'saved'}
    <SavedPanel {onselect} />
  {:else if tab === 'paste'}
    <!-- {#key}: si llegan datos nuevos del buscador, el formulario empieza de cero con ellos -->
    {#key draft}
      <PastePanel initial={draft} {onselect} />
    {/key}
  {/if}
</section>
