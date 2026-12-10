<!-- Aviso de fin de partida: ganada, rendido o sin tiempo. -->
<script lang="ts">
  import TrophyIcon from 'phosphor-svelte/lib/TrophyIcon'
  import HourglassSimpleIcon from 'phosphor-svelte/lib/HourglassSimpleIcon'
  import FlagIcon from 'phosphor-svelte/lib/FlagIcon'
  import DiceFiveIcon from 'phosphor-svelte/lib/DiceFiveIcon'
  import type { Game } from '../core'
  import { elapsedSeconds, stats } from '../core'
  import { formatTime } from '../format'

  interface Props {
    game: Game
    onrestart: () => void
    oncontinue: () => void
    onrandom: () => void
  }
  let { game, onrestart, oncontinue, onrandom }: Props = $props()

  const s = $derived(stats(game))

  const content = $derived.by(() => {
    switch (game.status) {
      case 'won':
        return {
          title: '¡Te la sabes!',
          text: `${s.total} palabras en ${formatTime(elapsedSeconds(game))}.`,
          tone: 'bg-signal',
        }
      case 'timeup':
        return {
          title: '¡Se acabó el tiempo!',
          text: `Has acertado ${s.guessed} de ${s.total} palabras (${s.percent}%). Las que faltaban están en rojo.`,
          tone: 'bg-stamp-crimson',
        }
      default:
        return {
          title: 'Te has rendido',
          text: `Has acertado ${s.guessed} de ${s.total} palabras (${s.percent}%). Las que faltaban están en rojo.`,
          tone: 'bg-stamp-crimson',
        }
    }
  })
</script>

<div
  class="mb-6 flex flex-wrap items-center justify-between gap-4 border-2 border-ink bg-aged p-4 shadow-[4px_4px_0_var(--shadow-ink)]"
>
  <div class="flex items-center gap-3.5">
    <div class="flex h-12 w-12 shrink-0 items-center justify-center border-2 border-ink text-2xl {content.tone}">
      {#if game.status === 'won'}<TrophyIcon size={26} />{:else if game.status === 'timeup'}<HourglassSimpleIcon
          size={26}
        />{:else}<FlagIcon size={26} />{/if}
    </div>
    <div>
      <h3 class="font-display text-lg font-black italic sm:text-xl">{content.title}</h3>
      <p class="font-mono text-xs text-graphite">{content.text}</p>
    </div>
  </div>
  <div class="flex flex-wrap items-center gap-2">
    {#if game.status === 'timeup'}
      <button type="button" class="tactile-btn bg-cream px-3 py-2 text-xs font-bold uppercase" onclick={oncontinue}>
        Seguir sin tiempo
      </button>
    {/if}
    <button
      type="button"
      class="tactile-btn flex items-center gap-1.5 bg-amber-300 px-3 py-2 text-xs font-extrabold text-[#161514] uppercase hover:bg-amber-400"
      onclick={onrandom}
    >
      <DiceFiveIcon size={16} /> Otra al azar
    </button>
    <button
      type="button"
      class="tactile-btn bg-signal px-4 py-2 text-xs font-extrabold text-[#faf6ee] uppercase"
      onclick={onrestart}
    >
      Jugar otra vez
    </button>
  </div>
</div>
