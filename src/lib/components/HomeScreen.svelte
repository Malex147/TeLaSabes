<!--
  Pantalla de inicio: qué es el juego y accesos directos para empezar.
  Si hay una partida a medias, ofrece seguir con ella.
-->
<script lang="ts">
  import DiceFiveIcon from 'phosphor-svelte/lib/DiceFiveIcon'
  import ArrowRightIcon from 'phosphor-svelte/lib/ArrowRightIcon'
  import type { Song } from '../core'
  import { recent } from '../library/library.svelte'
  import { roulette } from '../random/roulette.svelte'
  import SongList from './SongList.svelte'

  interface Props {
    /** Canción de la partida en curso, si la hay */
    current: Song | null
    oncontinue: () => void
    onsearch: () => void
    onpaste: () => void
    onrandom: () => void
    onguess: () => void
    onselect: (song: Song) => void
  }
  let { current, oncontinue, onsearch, onpaste, onrandom, onguess, onselect }: Props = $props()
</script>

<section class="tactile-card space-y-8 p-6 sm:p-10">
  <div class="grid items-center gap-8 md:grid-cols-[1fr_auto]">
    <div class="space-y-4">
      <h2 class="font-display text-3xl leading-[1.05] font-black italic sm:text-4xl lg:text-5xl">
        ¿Cuánto te sabes de la letra?
      </h2>
      <p class="max-w-xl text-sm leading-relaxed text-graphite sm:text-base">
        Elige una canción y escribe las palabras que recuerdes, en el orden que quieras. Cada palabra que aciertes
        aparece en todos los sitios donde sale, sin pulsar Enter.
      </p>

      <div class="flex flex-wrap items-center gap-3 pt-2">
        {#if current}
          <button
            type="button"
            class="tactile-btn max-w-full truncate bg-signal px-5 py-3 text-xs font-extrabold tracking-wider text-[#faf6ee] uppercase sm:text-sm"
            onclick={oncontinue}
          >
            Seguir con «{current.title}»
          </button>
        {/if}
        <button
          type="button"
          class={[
            'tactile-btn px-5 py-3 text-xs font-extrabold tracking-wider uppercase sm:text-sm',
            current ? 'bg-cream' : 'bg-signal text-[#faf6ee]',
          ]}
          onclick={onsearch}
        >
          Buscar canción
        </button>
        <button
          type="button"
          class="tactile-btn flex items-center gap-2 bg-amber-300 px-4 py-3 text-xs font-extrabold tracking-wider text-[#161514] uppercase hover:bg-amber-400 sm:text-sm"
          disabled={roulette.spinning}
          onclick={onrandom}
        >
          <DiceFiveIcon size={18} class={roulette.spinning ? 'dice-roll' : ''} />
          {roulette.spinning ? 'Buscando…' : 'Al azar'}
        </button>
        <button
          type="button"
          class="tactile-btn bg-cream px-4 py-3 text-xs font-bold tracking-wider uppercase sm:text-sm"
          onclick={onpaste}
        >
          Pegar letra
        </button>
      </div>

      {#if roulette.status}
        <p class="font-mono text-xs text-graphite">{roulette.status}</p>
      {/if}
    </div>

    <!-- Disco decorativo -->
    <div class="hidden justify-center md:flex" aria-hidden="true">
      <div
        class="record flex h-52 w-52 items-center justify-center rounded-full border-2 border-ink bg-[#161514] shadow-[4px_4px_0_var(--shadow-ink)]"
      >
        <div class="flex h-36 w-36 items-center justify-center rounded-full border border-[#faf6ee]/20">
          <div class="flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#faf6ee] bg-signal">
            <div class="h-3 w-3 rounded-full bg-[#faf6ee]"></div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <button
    type="button"
    class="group flex w-full flex-wrap items-center justify-between gap-3 border-2 border-dashed border-ink/50 p-4 text-left transition hover:border-signal hover:bg-aged"
    onclick={onguess}
  >
    <span>
      <span class="block font-display text-xl font-black italic group-hover:text-signal">¿Y al revés?</span>
      <span class="block text-sm text-graphite">Adivina la canción a partir de una estrofa.</span>
    </span>
    <span class="flex items-center gap-1 font-mono text-xs font-bold uppercase">Adivinar <ArrowRightIcon /></span>
  </button>

  {#if recent.items.length > 0}
    <div class="space-y-2 border-t-2 border-ink pt-5">
      <h3 class="font-mono text-[11px] font-bold text-graphite uppercase">Jugadas hace poco</h3>
      <SongList
        songs={recent.items}
        onplay={onselect}
        onremove={(s) => recent.remove(s.id)}
        removeLabel="Quitar de recientes"
      />
    </div>
  {/if}
</section>

<style>
  .record {
    animation: spin 12s linear infinite;
  }
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .record {
      animation: none;
    }
  }
</style>
