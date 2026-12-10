<!--
  "Adivina la canción", por la letra o por el sonido:
  - Por letra: sale una estrofa al azar y se pueden pedir más; las que
    contienen el título salen al final y con el título tapado.
  - Por sonido: suena 1 s del fragmento y se puede pedir más tiempo.
-->
<script lang="ts">
  import DiceFiveIcon from 'phosphor-svelte/lib/DiceFiveIcon'
  import XIcon from 'phosphor-svelte/lib/XIcon'
  import { tick } from 'svelte'
  import type { Song } from '../core'
  import {
    answer,
    AUDIO_STEPS,
    clipSeconds,
    createAudioRound,
    createRound,
    giveUp,
    misses,
    showMore,
    type GuessMode,
    type Round,
  } from '../guess/round'
  import { GENRES, LANGUAGES } from '../random/seeds'
  import { roulette } from '../random/roulette.svelte'
  import type { ItunesTrack } from '../services/itunes'
  import { settings } from '../settings/settings.svelte'
  import AudioClip from './AudioClip.svelte'
  import RandomFilters from './RandomFilters.svelte'
  import SongAnswer from './SongAnswer.svelte'

  interface Props {
    /** Jugar la canción en el modo de completar la letra */
    onplay: (song: Song) => void
  }
  let { onplay }: Props = $props()

  let round = $state<Round | null>(null)
  /** En el modo artista, sus canciones: el campo de respuesta sugiere solo de ellas */
  let catalog = $state<ItunesTrack[] | null>(null)
  let answerInput = $state<SongAnswer>()
  let clip = $state<AudioClip>()
  /** Último fallo, para sacudir el campo un momento */
  let wrong = $state(false)

  /** Cuántas canciones probar si alguna no sirve (sin estrofas aprovechables) */
  const TRIES = 3

  const modes: { value: GuessMode; label: string }[] = [
    { value: 'lyrics', label: 'Por letra' },
    { value: 'audio', label: 'Por sonido' },
  ]

  function setMode(mode: GuessMode) {
    settings.guessMode = mode
    // Una ronda del otro modo ya no tiene sentido
    if (round && round.mode !== mode) round = null
  }

  async function newRound() {
    const audio = settings.guessMode === 'audio'
    // Se mira antes de girar: si cambian los filtros a mitad de ronda, no afecta a esta
    const artist = settings.randomMode === 'artist' ? settings.randomArtist : null
    for (let i = 0; i < TRIES; i++) {
      const song = await roulette.spin(round?.song.title, { needPreview: audio, hidden: true })
      if (!song) return
      const next = audio ? createAudioRound(song) : createRound(song)
      if (next) {
        // Ya está descargada (la ha usado la ruleta); si falla, se busca en todo iTunes
        catalog = artist ? await roulette.artistSongs(artist.id).catch(() => null) : null
        round = next
        await tick() // esperar a que existan el reproductor y el campo
        answerInput?.focus()
        clip?.play()
        return
      }
    }
  }

  async function more() {
    if (!round || !showMore(round)) return
    if (round.mode === 'audio') {
      await tick() // que el reproductor reciba los segundos nuevos antes de tocar
      clip?.play()
    }
  }

  function handleAnswer(guess: { title: string; artist?: string }) {
    if (!round) return
    if (!answer(round, guess)) {
      wrong = true
      setTimeout(() => (wrong = false), 400)
    }
  }

  /** Resumen de los filtros para el desplegable ("De Extremoduro", "Pop · Español") */
  const source = $derived.by(() => {
    if (settings.randomMode === 'artist') {
      return settings.randomArtist ? `De ${settings.randomArtist.name}` : 'Elige un artista'
    }
    const lang = LANGUAGES.find((l) => l.value === settings.randomLang)!.label
    const genre = GENRES.find((g) => g.value === settings.randomGenre)!.label
    return settings.randomLang === 'any' && settings.randomGenre === 'any' ? 'Cualquier canción' : `${genre} · ${lang}`
  })

  const finished = $derived(round !== null && round.status !== 'playing')
  const left = $derived(round ? round.total - round.shown : 0)

  /** Texto del botón de pedir otra pista */
  const moreLabel = $derived.by(() => {
    if (!round) return ''
    if (round.mode === 'audio') {
      return left > 0 ? `Más tiempo (+${AUDIO_STEPS[round.shown] - clipSeconds(round)} s)` : 'Ya suena todo'
    }
    return left > 0 ? `Otra estrofa (quedan ${left})` : 'No quedan más estrofas'
  })

  /** "Con 2 estrofas" / "En 4 s" para el resumen final */
  const usedLabel = $derived.by(() => {
    if (!round) return ''
    if (round.mode === 'audio') return `En ${clipSeconds(round)} s`
    return `Con ${round.shown} ${round.shown === 1 ? 'estrofa' : 'estrofas'}`
  })
</script>

<section class="tactile-card space-y-5 p-4 sm:p-6">
  <div class="flex flex-wrap items-start justify-between gap-3">
    <div>
      <h2 class="font-display text-2xl font-black italic sm:text-3xl">Adivina la canción</h2>
      <p class="text-sm text-graphite">
        {settings.guessMode === 'audio'
          ? 'Escucha un segundo. ¿Sabes qué canción es? Puedes pedir más tiempo.'
          : 'Te enseño una estrofa. ¿Sabes de qué canción es? Puedes pedir más.'}
      </p>
    </div>
    <button
      type="button"
      class="tactile-btn flex items-center gap-2 bg-amber-300 px-4 py-2.5 text-xs font-extrabold tracking-wider text-[#161514] uppercase hover:bg-amber-400"
      disabled={roulette.spinning || !roulette.ready}
      onclick={newRound}
    >
      <DiceFiveIcon size={18} class={roulette.spinning ? 'dice-roll' : ''} />
      {roulette.spinning ? 'Buscando…' : round ? 'Otra canción' : 'Empezar'}
    </button>
  </div>

  <div class="flex border-2 border-ink" role="group" aria-label="Cómo adivinar">
    {#each modes as mode (mode.value)}
      <button
        type="button"
        class={[
          'flex-1 px-3 py-2 text-xs font-extrabold tracking-wider uppercase transition',
          settings.guessMode === mode.value ? 'bg-ink text-cream' : 'bg-cream hover:bg-aged',
        ]}
        aria-pressed={settings.guessMode === mode.value}
        disabled={roulette.spinning}
        onclick={() => setMode(mode.value)}
      >
        {mode.label}
      </button>
    {/each}
  </div>

  <!-- <details>: un desplegable del propio HTML, sin código para abrir y cerrar -->
  <details class="border-2 border-ink/40" open={!round}>
    <summary class="cursor-pointer px-3 py-2 font-mono text-xs font-bold uppercase">Canciones: {source}</summary>
    <div class="border-t-2 border-ink/20 p-3">
      <RandomFilters />
    </div>
  </details>

  {#if roulette.status}
    <p class="font-mono text-xs text-graphite">{roulette.status}</p>
  {/if}

  {#if round}
    {#if round.mode === 'lyrics'}
      <div class="lyric-sheet space-y-4 border-2 border-ink bg-paper p-4 sm:p-6">
        {#each round.stanzas.slice(0, round.shown) as stanza, i (i)}
          <div class="stanza">
            <div class="mb-1 font-mono text-[11px] font-bold text-graphite uppercase">Estrofa {i + 1}</div>
            {#each stanza as line, j (j)}
              <p class="font-display text-lg leading-snug italic sm:text-xl">{line}</p>
            {/each}
          </div>
        {/each}
      </div>
    {:else if !finished}
      <!-- {#key}: un reproductor nuevo para cada canción -->
      {#key round}
        <AudioClip
          bind:this={clip}
          src={round.song.preview!}
          seconds={clipSeconds(round)}
          max={AUDIO_STEPS.at(-1)!}
          steps={AUDIO_STEPS}
        />
      {/key}
    {/if}

    {#if finished}
      <div
        class={[
          'flex flex-wrap items-center gap-4 border-2 p-4',
          round.status === 'won' ? 'border-emerald-600 bg-emerald-500/10' : 'border-signal bg-signal/10',
        ]}
      >
        {#if round.song.cover}
          <img src={round.song.cover} alt="" class="h-20 w-20 shrink-0 border-2 border-ink object-cover" />
        {/if}
        <div class="min-w-0 flex-1 space-y-1">
          <p class="font-mono text-xs font-bold uppercase">
            {#if round.status === 'won'}
              ¡Acertaste! {usedLabel} y {misses(round)}
              {misses(round) === 1 ? 'fallo' : 'fallos'}
            {:else}
              Era…
            {/if}
          </p>
          <p class="truncate font-display text-xl font-black italic">{round.song.title}</p>
          <p class="truncate font-mono text-sm text-graphite">{round.song.artist}</p>
          {#if round.song.preview}
            <audio controls src={round.song.preview} class="mt-2 h-9 w-full max-w-sm"></audio>
          {/if}
        </div>
        <div class="flex flex-wrap gap-2">
          <button
            type="button"
            class="tactile-btn bg-cream px-3 py-2 text-xs font-bold uppercase"
            onclick={() => onplay(round!.song)}
          >
            Completar su letra
          </button>
          <button
            type="button"
            class="tactile-btn bg-signal px-4 py-2 text-xs font-extrabold text-[#faf6ee] uppercase"
            disabled={roulette.spinning}
            onclick={newRound}
          >
            Otra canción
          </button>
        </div>
      </div>
    {:else}
      <div class:shake={wrong}>
        <SongAnswer bind:this={answerInput} songs={catalog} onanswer={handleAnswer} />
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          class="tactile-btn bg-cream px-3 py-2 text-xs font-bold uppercase"
          disabled={left === 0}
          onclick={more}
        >
          {moreLabel}
        </button>
        <button
          type="button"
          class="tactile-btn bg-rose-200 px-3 py-2 text-xs font-bold text-[#161514] uppercase hover:bg-rose-300"
          onclick={() => round && giveUp(round)}
        >
          Me rindo
        </button>
      </div>
    {/if}

    {#if round.attempts.some((a) => !a.correct)}
      <ul class="space-y-1">
        {#each round.attempts.filter((a) => !a.correct) as a, i (i)}
          <li class="font-mono text-xs text-graphite">
            <XIcon class="inline align-[-2px] text-signal" />
            {a.title}{a.artist ? ` — ${a.artist}` : ''}
          </li>
        {/each}
      </ul>
    {/if}
  {/if}
</section>

<style>
  .stanza + .stanza {
    border-top: 1px dashed color-mix(in srgb, currentColor 25%, transparent);
    padding-top: 1rem;
  }
  .shake {
    animation: shake 0.35s;
  }
  @keyframes shake {
    25% {
      transform: translateX(-6px);
    }
    50% {
      transform: translateX(6px);
    }
    75% {
      transform: translateX(-3px);
    }
  }
</style>
