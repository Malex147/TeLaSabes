<!-- Filtros de la canción aleatoria: por estilo (idioma y estilo), de un artista o de una lista tuya. Se guardan en los ajustes. -->
<script lang="ts">
  import { GENRES, LANGUAGES } from '../random/seeds'
  import { settings } from '../settings/settings.svelte'
  import ArtistPicker from './ArtistPicker.svelte'
  import ListPicker from './ListPicker.svelte'

  const modes = [
    { value: 'style', label: 'Por estilo' },
    { value: 'artist', label: 'De un artista' },
    { value: 'list', label: 'De una lista' },
  ] as const
</script>

<div class="space-y-4">
  <div class="flex border-2 border-ink" role="group" aria-label="Tipo de canción aleatoria">
    {#each modes as mode (mode.value)}
      <button
        type="button"
        class={[
          'flex-1 px-1.5 py-2 text-xs font-extrabold tracking-wide uppercase transition sm:px-3 sm:tracking-wider',
          settings.randomMode === mode.value ? 'bg-ink text-cream' : 'bg-cream hover:bg-aged',
        ]}
        aria-pressed={settings.randomMode === mode.value}
        onclick={() => (settings.randomMode = mode.value)}
      >
        {mode.label}
      </button>
    {/each}
  </div>

  {#if settings.randomMode === 'artist'}
    <ArtistPicker bind:artist={settings.randomArtist} />
  {:else if settings.randomMode === 'list'}
    <ListPicker />
  {:else}
    <div class="grid gap-3 sm:grid-cols-2">
      <label class="space-y-1">
        <span class="block font-mono text-[11px] font-bold uppercase">Idioma</span>
        <select bind:value={settings.randomLang} class="w-full border-2 px-3 py-2 text-sm font-bold">
          {#each LANGUAGES as option (option.value)}
            <option value={option.value}>{option.label}</option>
          {/each}
        </select>
      </label>
      <label class="space-y-1">
        <span class="block font-mono text-[11px] font-bold uppercase">Estilo</span>
        <select bind:value={settings.randomGenre} class="w-full border-2 px-3 py-2 text-sm font-bold">
          {#each GENRES as option (option.value)}
            <option value={option.value}>{option.label}</option>
          {/each}
        </select>
      </label>
    </div>
  {/if}
</div>
