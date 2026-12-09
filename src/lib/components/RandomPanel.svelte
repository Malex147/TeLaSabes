<!-- Canción aleatoria: elegir idioma y estilo y girar la ruleta. -->
<script lang="ts">
  import type { Song } from '../core'
  import { roulette } from '../random/roulette.svelte'
  import { settings } from '../settings/settings.svelte'
  import { GENRES, LANGUAGES } from '../random/seeds'

  interface Props {
    onselect: (song: Song) => void
  }
  let { onselect }: Props = $props()

  async function spin() {
    const song = await roulette.spin()
    if (song) onselect(song)
  }

  function spinAnything() {
    settings.randomLang = 'any'
    settings.randomGenre = 'any'
    spin()
  }
</script>

<div class="space-y-4">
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

  <div class="flex flex-wrap items-center gap-2">
    <button
      type="button"
      class="tactile-btn flex items-center gap-2 bg-amber-300 px-4 py-2.5 text-xs font-extrabold tracking-wider text-[#161514] uppercase hover:bg-amber-400"
      disabled={roulette.spinning}
      onclick={spin}
    >
      <span class={['inline-block text-base', roulette.spinning && 'dice-roll']}>🎲</span>
      {roulette.spinning ? 'Buscando…' : 'Girar'}
    </button>
    <button
      type="button"
      class="tactile-btn bg-cream px-3 py-2.5 text-xs font-bold tracking-wider uppercase"
      disabled={roulette.spinning}
      onclick={spinAnything}
    >
      Lo que sea
    </button>
  </div>

  {#if roulette.status}
    <p class="font-mono text-xs text-graphite">{roulette.status}</p>
  {/if}
</div>

<style>
  .dice-roll {
    animation: roll 0.65s cubic-bezier(0.34, 1.56, 0.64, 1) infinite;
  }
  @keyframes roll {
    25% {
      transform: rotate(-18deg) scale(1.12);
    }
    50% {
      transform: rotate(18deg) scale(1.16);
    }
    100% {
      transform: rotate(360deg);
    }
  }
</style>
