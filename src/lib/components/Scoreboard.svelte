<!-- Marcador: palabras acertadas, reloj (pulsándolo se configura) y pausa. -->
<script lang="ts">
  import HourglassSimpleIcon from 'phosphor-svelte/lib/HourglassSimpleIcon'
  import TimerIcon from 'phosphor-svelte/lib/TimerIcon'
  import CaretDownIcon from 'phosphor-svelte/lib/CaretDownIcon'
  import type { Game, TimerMode } from '../core'
  import { gamePoints, isFinished, stats } from '../core'
  import { formatTime } from '../format'
  import TimerMenu from './TimerMenu.svelte'

  interface Props {
    game: Game
    onpause: () => void
    onsettimer: (mode: TimerMode, duration: number) => void
  }
  let { game, onpause, onsettimer }: Props = $props()

  let menuOpen = $state(false)
  let container: HTMLElement

  function applyTimer(mode: TimerMode, duration: number) {
    menuOpen = false
    onsettimer(mode, duration)
  }

  // Cerrar el menú al pulsar fuera del marcador o con Escape
  function handleWindowClick(e: MouseEvent) {
    if (menuOpen && !container.contains(e.target as Node)) menuOpen = false
  }

  const s = $derived(stats(game))
  const points = $derived(gamePoints(game))
  const isCountdown = $derived(game.timer.mode === 'countdown')
  const urgent = $derived(isCountdown && game.timer.seconds > 0 && game.timer.seconds <= 10)
  const warning = $derived(isCountdown && game.timer.seconds > 10 && game.timer.seconds <= 30)
  const canPause = $derived(game.status === 'playing' || game.status === 'paused')
</script>

<svelte:window onclick={handleWindowClick} onkeydown={(e) => e.key === 'Escape' && (menuOpen = false)} />

<div
  bind:this={container}
  class="relative flex items-center gap-2 border-2 border-ink bg-cream px-2.5 py-1.5 font-mono text-xs shadow-[inset_2px_2px_0_rgba(0,0,0,0.07),3px_3px_0_var(--shadow-ink)]"
>
  <div class="flex items-center gap-1 border-[1.5px] border-ink bg-recessed px-2 py-0.5" title="Palabras acertadas">
    <span class="mr-0.5 inline-block h-1.5 w-1.5 rounded-full bg-signal"></span>
    <span class="text-sm font-extrabold">{s.guessed}</span>
    <span class="text-graphite">/</span>
    <span class="font-bold text-graphite">{s.total}</span>
    <span class="ml-0.5 hidden text-[10px] font-bold text-signal sm:inline">({s.percent}%)</span>
  </div>

  <div
    class="flex items-center gap-1 border-[1.5px] border-ink bg-recessed px-2 py-0.5"
    title="Puntos: +10 por palabra, +5 si viste la inicial, −10 con pista. Si la completas, terminar rápido los multiplica hasta ×2 (en menos de 10 min)."
  >
    <span class="text-sm font-extrabold">{points.total}</span>
    <span class="text-[10px] font-bold text-graphite">pts</span>
  </div>

  <button
    type="button"
    class="flex items-center gap-1.5 border-[1.5px] border-ink bg-recessed px-2 py-0.5 transition hover:border-signal disabled:hover:border-ink"
    title="{isCountdown ? 'Tiempo restante' : 'Tiempo jugado'} · pulsa para configurar el reloj"
    aria-expanded={menuOpen}
    disabled={isFinished(game)}
    onclick={() => (menuOpen = !menuOpen)}
  >
    {#if isCountdown}<HourglassSimpleIcon size={12} class="text-graphite" />{:else}<TimerIcon
        size={12}
        class="text-graphite"
      />{/if}
    <span class="text-sm font-extrabold tracking-wider" class:text-stamp-amber={warning} class:urgent>
      {formatTime(game.timer.seconds)}
    </span>
    <CaretDownIcon size={10} class="text-graphite" />
  </button>

  <button
    type="button"
    class="border border-ink bg-aged px-2 py-1 text-[10px] font-extrabold tracking-wider uppercase shadow-[1px_1px_0_var(--shadow-ink)] transition hover:bg-signal hover:text-[#faf6ee] disabled:opacity-40 disabled:hover:bg-aged disabled:hover:text-ink"
    disabled={!canPause}
    onclick={onpause}
  >
    {game.status === 'paused' ? 'Seguir' : 'Pausa'}
  </button>

  {#if menuOpen}
    <TimerMenu
      mode={game.timer.mode}
      duration={game.timer.duration}
      onapply={applyTimer}
      onclose={() => (menuOpen = false)}
    />
  {/if}
</div>

<style>
  .urgent {
    color: #dc2626;
    animation: blink 0.85s infinite ease-in-out;
  }
  /* :global() sale del "ámbito" del componente para mirar la clase de <html> */
  :global(html.dark) .urgent {
    color: #f87171;
  }
  @keyframes blink {
    50% {
      opacity: 0.35;
    }
  }
</style>
