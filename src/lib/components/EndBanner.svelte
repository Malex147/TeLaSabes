<!-- Aviso de fin de partida: ganada, rendido o sin tiempo. -->
<script lang="ts">
  import TrophyIcon from 'phosphor-svelte/lib/TrophyIcon'
  import HourglassSimpleIcon from 'phosphor-svelte/lib/HourglassSimpleIcon'
  import FlagIcon from 'phosphor-svelte/lib/FlagIcon'
  import DiceFiveIcon from 'phosphor-svelte/lib/DiceFiveIcon'
  import type { Game, GamePoints } from '../core'
  import { elapsedSeconds, stats, WORD_POINTS } from '../core'
  import { formatTime } from '../format'

  interface Props {
    game: Game
    points: GamePoints
    /** Frente al récord de la canción (null mientras no se haya apuntado) */
    record: { previousBest: number | null; newBest: boolean } | null
    onrestart: () => void
    oncontinue: () => void
    onrandom: () => void
  }
  let { game, points, record, onrestart, oncontinue, onrandom }: Props = $props()

  const s = $derived(stats(game))
  /** El multiplicador del tiempo, con coma decimal: "1,6" */
  const multiplier = $derived(
    (1 + points.timeBonus / Math.max(1, points.words)).toLocaleString('es', { maximumFractionDigits: 1 }),
  )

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
      <!-- Desglose: solo lo que haya puntuado -->
      <p class="mt-1 font-mono text-xs">
        <span class="text-base font-extrabold">{points.total} puntos</span>
        <span class="text-graphite">
          {#if points.guessed}
            · {points.guessed}
            {points.guessed === 1 ? 'adivinada' : 'adivinadas'} +{points.guessed * WORD_POINTS.guessed}
          {/if}
          {#if points.peeked}· {points.peeked} con la inicial +{points.peeked * WORD_POINTS.peeked}{/if}
          {#if points.hinted}· {points.hinted} con pista −{points.hinted * -WORD_POINTS.hinted}{/if}
          {#if points.timeBonus}· tiempo ×{multiplier} +{points.timeBonus}{/if}
        </span>
      </p>
      {#if record}
        <p class="mt-0.5 flex items-center gap-1 font-mono text-xs font-bold">
          {#if record.newBest && record.previousBest !== null}
            <TrophyIcon size={14} weight="fill" class="text-signal" />
            <span class="text-signal">¡Nuevo récord en esta canción! Antes: {record.previousBest}</span>
          {:else if record.newBest}
            <span class="text-graphite">Primera vez que la terminas: ya tienes récord</span>
          {:else}
            <span class="text-graphite">Tu récord en esta canción: {record.previousBest}</span>
          {/if}
        </p>
      {/if}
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
