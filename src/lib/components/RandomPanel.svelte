<!-- Canción aleatoria: por idioma y estilo, o de un artista concreto. -->
<script lang="ts">
  import type { Song } from '../core'
  import { roulette } from '../random/roulette.svelte'
  import { settings } from '../settings/settings.svelte'
  import RandomFilters from './RandomFilters.svelte'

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
  <RandomFilters />

  <div class="flex flex-wrap items-center gap-2">
    <button
      type="button"
      class="tactile-btn flex items-center gap-2 bg-amber-300 px-4 py-2.5 text-xs font-extrabold tracking-wider text-[#161514] uppercase hover:bg-amber-400"
      disabled={roulette.spinning || !roulette.ready}
      onclick={spin}
    >
      <span class={['inline-block text-base', roulette.spinning && 'dice-roll']}>🎲</span>
      {roulette.spinning ? 'Buscando…' : 'Girar'}
    </button>
    {#if settings.randomMode === 'style'}
      <button
        type="button"
        class="tactile-btn bg-cream px-3 py-2.5 text-xs font-bold tracking-wider uppercase"
        disabled={roulette.spinning}
        onclick={spinAnything}
      >
        Lo que sea
      </button>
    {/if}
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
