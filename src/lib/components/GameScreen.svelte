<!--
  Pantalla de partida. Es la que tiene el estado de la partida (`game`) y la
  conecta con el motor (../core): los componentes hijos solo lo pintan y
  avisan con callbacks (onguess, onpause...) cuando el jugador hace algo.
-->
<script lang="ts">
  import StarIcon from 'phosphor-svelte/lib/StarIcon'
  import DiceFiveIcon from 'phosphor-svelte/lib/DiceFiveIcon'
  import ArrowCounterClockwiseIcon from 'phosphor-svelte/lib/ArrowCounterClockwiseIcon'
  import XIcon from 'phosphor-svelte/lib/XIcon'
  import ScissorsIcon from 'phosphor-svelte/lib/ScissorsIcon'
  import PencilSimpleIcon from 'phosphor-svelte/lib/PencilSimpleIcon'
  import { untrack } from 'svelte'
  import {
    continueAfterTimeUp,
    createGame,
    giveUp,
    guess,
    hintNext,
    hintWord,
    isActive,
    isFinished,
    removeLine,
    replaceLyrics,
    stats,
    setTimer,
    setVocalMode,
    couldBeLonger,
    gamePoints,
    tick,
    togglePause,
    type Song,
    type TimerMode,
  } from '../core'
  import { recent, saved } from '../library/library.svelte'
  import { songRecords } from '../library/songRecords.svelte'
  import { roulette } from '../random/roulette.svelte'
  import { settings } from '../settings/settings.svelte'
  import EditLyricsDialog from './EditLyricsDialog.svelte'
  import EndBanner from './EndBanner.svelte'
  import LyricsBoard from './LyricsBoard.svelte'
  import Scoreboard from './Scoreboard.svelte'
  import SongHeader from './SongHeader.svelte'
  import WordInput from './WordInput.svelte'

  interface Props {
    song: Song
    /** false cuando el jugador se va a otra pantalla */
    visible: boolean
    /** Pide otra canción al azar */
    onrandom: () => void
  }
  let { song, visible, onrandom }: Props = $props()

  // Al meter la partida en $state, Svelte se entera de cualquier cambio que
  // hagan las funciones del motor (guess, tick...) y repinta lo necesario.
  // (solo usamos la canción inicial; Svelte avisaría de que `song` podría cambiar)
  // svelte-ignore state_referenced_locally
  let game = $state(newGame(song))

  /** Partida nueva con el modo vocal y el reloj de los ajustes */
  function newGame(s: Song) {
    return createGame(s, {
      vocalMode: settings.vocalMode,
      timerMode: settings.timerMode,
      countdownDuration: settings.countdownDuration,
    })
  }

  // Si se cambia el modo vocal en los ajustes, aplicarlo a la partida en curso
  $effect(() => {
    const mode = settings.vocalMode
    untrack(() => setVocalMode(game, mode))
  })
  let input: WordInput

  // El reloj: mientras se juega, un tick por segundo. La función que devuelve
  // el $effect se ejecuta al salir de 'playing' y para el intervalo.
  $effect(() => {
    if (game.status !== 'playing') return
    const id = setInterval(() => tick(game), 1000)
    return () => clearInterval(id)
  })

  // Si el jugador se va a otra pantalla en plena partida, pausarla.
  // Al volver, enfocar el campo de texto si se puede escribir.
  // untrack(): lo de dentro no cuenta como dependencia, así el efecto solo se
  // repite cuando cambia `visible` y no cada vez que cambia la partida.
  $effect(() => {
    const isVisible = visible
    untrack(() => {
      if (!isVisible && game.status === 'playing') togglePause(game)
      if (isVisible) input?.focus()
    })
  })

  // Al terminar la partida, llevar el aviso a la vista
  let board: HTMLElement
  $effect(() => {
    if (isFinished(game)) board?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  })

  // ─── Puntos y récord de la canción ───
  const points = $derived(gamePoints(game))
  /** Cómo queda la partida frente al récord de la canción (al terminarla) */
  let record = $state<{ previousBest: number | null; newBest: boolean } | null>(null)
  /** Con qué final se apuntó ya: tras "Seguir sin tiempo" se puede volver a terminar */
  let recordedStatus: string | null = null

  $effect(() => {
    if (!isFinished(game)) return
    const status = game.status
    untrack(() => {
      if (recordedStatus === status) return
      recordedStatus = status
      record = songRecords.add(game.song, gamePoints(game).total)
    })
  })

  function handleGuess(text: string): number {
    return guess(game, text).length
  }

  function handleWordClick(id: number) {
    hintWord(game, id)
    input.focus()
  }

  function handleHint() {
    const revealed = hintNext(game)
    if (revealed.length > 0) {
      document.getElementById(`word-${revealed[0].id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
    input.focus()
  }

  function handlePause() {
    togglePause(game)
    if (game.status === 'playing') input.focus()
  }

  const isSaved = $derived(saved.has(game.song))

  function toggleSaved() {
    if (isSaved) saved.removeSong(game.song)
    else saved.add(game.song)
  }

  function handleSetTimer(mode: TimerMode, duration: number) {
    settings.timerMode = mode
    settings.countdownDuration = duration
    setTimer(game, mode, duration)
    input.focus()
  }

  function restart() {
    game = newGame(game.song)
    record = null
    recordedStatus = null
    input.clear()
    input.focus()
  }

  function handleContinue() {
    continueAfterTimeUp(game)
    input.focus()
  }

  const progress = $derived(stats(game).percent)

  // ─── Editar la letra ───
  let trimming = $state(false)
  let editDialog: EditLyricsDialog

  function handleRemoveLine(sourceIndex: number) {
    removeLine(game, sourceIndex)
    syncLibrary()
  }

  function handleEditLyrics(lyrics: string) {
    replaceLyrics(game, lyrics)
    syncLibrary()
    input.focus()
  }

  /** Guarda la letra corregida también en guardadas (si lo está) y en recientes */
  function syncLibrary() {
    const song = $state.snapshot(game.song)
    if (saved.has(song)) saved.add(song)
    recent.add(song)
  }

  // Alto de la parte de arriba de la consola (disco + botones). En móvil la
  // consola se pega arriba desplazada esa altura hacia fuera, así que al hacer
  // scroll solo queda a la vista el campo de texto y el marcador.
  // bind:clientHeight mantiene esta variable al día aunque cambie el tamaño.
  let topHeight = $state(0)
</script>

<div class="flex flex-col gap-5">
  <!-- Consola: se queda pegada arriba al hacer scroll (en móvil, solo su parte de abajo) -->
  <section
    class="tactile-deck sticky top-[calc(-1*var(--hide))] z-30 p-3.5 sm:p-4 md:top-2"
    style:--hide="{topHeight + 2}px"
  >
    <div bind:clientHeight={topHeight} class="pb-3">
      <div class="flex flex-wrap items-center justify-between gap-3 border-b-2 border-ink pb-3">
        <SongHeader song={game.song} spinning={game.status === 'playing'} />

        <div class="flex items-center gap-2">
          <button
            type="button"
            class={[
              'tactile-btn px-2.5 py-2 text-xs font-extrabold',
              isSaved ? 'bg-signal text-[#faf6ee]' : 'bg-cream',
            ]}
            title={isSaved ? 'Quitar de guardadas' : 'Guardar canción'}
            aria-label={isSaved ? 'Quitar de guardadas' : 'Guardar canción'}
            aria-pressed={isSaved}
            onclick={toggleSaved}
          >
            <StarIcon size={18} weight={isSaved ? 'fill' : 'bold'} />
          </button>
          <button
            type="button"
            class="tactile-btn bg-cream px-2 py-1.5 text-sm"
            title="Otra canción al azar"
            aria-label="Otra canción al azar"
            disabled={roulette.spinning}
            onclick={onrandom}
          >
            <DiceFiveIcon size={18} class={roulette.spinning ? 'dice-roll' : ''} />
          </button>
          <button
            type="button"
            class="tactile-btn bg-amber-300 px-3 py-2 text-xs font-extrabold tracking-wider text-[#161514] uppercase hover:bg-amber-400"
            title="Destapa la siguiente palabra oculta"
            disabled={!isActive(game)}
            onclick={handleHint}
          >
            Pista
          </button>
          <button
            type="button"
            class="tactile-btn bg-rose-200 px-3 py-2 text-xs font-extrabold tracking-wider text-[#161514] uppercase hover:bg-rose-300"
            title="Destapa toda la letra y termina"
            disabled={isFinished(game)}
            onclick={() => giveUp(game)}
          >
            Rendirse
          </button>
          <button
            type="button"
            class="tactile-btn bg-cream px-2.5 py-2 text-xs font-extrabold"
            title="Reiniciar la partida"
            aria-label="Reiniciar la partida"
            onclick={restart}
          >
            <ArrowCounterClockwiseIcon size={18} />
          </button>
        </div>
      </div>
    </div>

    <div class="flex flex-col gap-3">
      <div class="flex flex-col items-stretch gap-2.5 sm:flex-row sm:items-center">
        <WordInput
          bind:this={input}
          disabled={!isActive(game)}
          onguess={handleGuess}
          shouldwait={(text) => couldBeLonger(game, text)}
        />
        <Scoreboard {game} onpause={handlePause} onsettimer={handleSetTimer} />
      </div>

      <div class="h-2.5 w-full overflow-hidden border-2 border-ink bg-cream p-0.5">
        <div class="h-full bg-signal transition-all duration-300" style:width="{progress}%"></div>
      </div>
    </div>
  </section>

  <!-- Hoja con la letra -->
  <section bind:this={board} class="tactile-card lyric-sheet relative min-h-[420px] scroll-mt-48 p-4 sm:p-7">
    {#if game.status === 'paused'}
      <div class="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-aged/95 p-6 text-center">
        <h3 class="font-display text-2xl font-black italic">En pausa</h3>
        <p class="max-w-xs text-sm font-medium text-graphite">El reloj está parado y la letra oculta.</p>
        <button
          type="button"
          class="tactile-btn bg-signal px-5 py-2.5 text-xs font-extrabold tracking-wider text-[#faf6ee] uppercase"
          onclick={handlePause}
        >
          Seguir jugando
        </button>
      </div>
    {/if}

    {#if isFinished(game)}
      <EndBanner {game} {points} {record} onrestart={restart} oncontinue={handleContinue} {onrandom} />
    {/if}

    {#if roulette.status && !roulette.spinning}
      <p class="mb-3 font-mono text-xs text-graphite">{roulette.status}</p>
    {/if}

    <!-- Herramientas de la letra -->
    <div class="mb-4 flex flex-wrap items-center justify-end gap-2">
      {#if trimming}
        <span class="mr-auto font-mono text-[11px] font-bold text-stamp-crimson">
          Pulsa <XIcon class="inline align-[-2px]" /> en las líneas que sobran.
        </span>
      {/if}
      <button
        type="button"
        class={[
          'tactile-btn flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-bold tracking-wider uppercase',
          trimming ? 'bg-stamp-crimson text-[#faf6ee]' : 'bg-cream',
        ]}
        aria-pressed={trimming}
        onclick={() => (trimming = !trimming)}
      >
        {#if trimming}Listo{:else}<ScissorsIcon size={14} /> Recortar líneas{/if}
      </button>
      <button
        type="button"
        class="tactile-btn flex items-center gap-1.5 bg-cream px-2.5 py-1.5 text-[11px] font-bold tracking-wider uppercase"
        onclick={() => editDialog.open(game.song.lyrics)}
      >
        <PencilSimpleIcon size={14} /> Editar letra
      </button>
    </div>

    <LyricsBoard
      lines={game.lines}
      words={game.words}
      onwordclick={handleWordClick}
      {trimming}
      onremoveline={handleRemoveLine}
    />
  </section>
</div>

<EditLyricsDialog bind:this={editDialog} onapply={handleEditLyrics} />

<style>
  /* Línea roja vertical del margen, como en una hoja de cuaderno */
  .lyric-sheet {
    background-image: linear-gradient(to right, rgba(255, 79, 24, 0.22) 2px, transparent 2px);
    background-position: 3.1rem 0;
    background-repeat: repeat-y;
  }
  @media (max-width: 640px) {
    .lyric-sheet {
      background-position: 2.35rem 0;
    }
  }
</style>
