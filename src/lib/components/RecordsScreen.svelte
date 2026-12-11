<!--
  Pantalla de récords: lo mejor de "completar la letra" (por canción) y de
  "adivina la canción" (por artista o estilo), con un resumen arriba.
-->
<script lang="ts">
  import FireIcon from 'phosphor-svelte/lib/FireIcon'
  import PlayIcon from 'phosphor-svelte/lib/PlayIcon'
  import TrophyIcon from 'phosphor-svelte/lib/TrophyIcon'
  import type { Song } from '../core'
  import { guessRecords } from '../guess/records.svelte'
  import { recent, saved } from '../library/library.svelte'
  import { sameSong } from '../library/songList'
  import { songRecords } from '../library/songRecords.svelte'
  import { summarize } from '../records/summary'

  interface Props {
    /** Volver a jugar una canción (para intentar batir su récord) */
    onplay: (song: Song) => void
    /** Ir a jugar cuando aún no hay récords */
    onsongs: () => void
    onguess: () => void
  }
  let { onplay, onsongs, onguess }: Props = $props()

  const summary = $derived(summarize(songRecords.all, guessRecords.all))

  /** La letra solo la tenemos si la canción está en guardadas o recientes */
  function playable(song: { title: string; artist: string }): Song | undefined {
    return [...saved.items, ...recent.items].find((s) => sameSong(s, song))
  }

  const fmt = (n: number) => n.toLocaleString('es')
</script>

<section class="tactile-card space-y-6 p-4 sm:p-6">
  <div>
    <h2 class="font-display text-2xl font-black italic sm:text-3xl">Tus récords</h2>
    <p class="text-sm text-graphite">Lo mejor que has hecho en cada canción y en cada categoría de Adivinar.</p>
  </div>

  <!-- Resumen -->
  <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
    <div class="border-2 border-ink bg-aged p-3">
      <div class="font-mono text-[11px] font-bold text-graphite uppercase">Canciones</div>
      <div class="font-display text-2xl font-black">{summary.songs.length}</div>
      <div class="font-mono text-[11px] text-graphite">con récord</div>
    </div>
    <div class="border-2 border-ink bg-aged p-3">
      <div class="font-mono text-[11px] font-bold text-graphite uppercase">Mejor partida</div>
      <div class="font-display text-2xl font-black">{fmt(summary.totals.bestSong?.best ?? 0)}</div>
      <div class="truncate font-mono text-[11px] text-graphite">{summary.totals.bestSong?.title ?? '—'}</div>
    </div>
    <div class="border-2 border-ink bg-aged p-3">
      <div class="font-mono text-[11px] font-bold text-graphite uppercase">Adivinadas</div>
      <div class="font-display text-2xl font-black">
        {summary.totals.guessed}<span class="text-base text-graphite">/{summary.totals.played}</span>
      </div>
      <div class="font-mono text-[11px] text-graphite">{fmt(summary.totals.guessPoints)} pts</div>
    </div>
    <div class="border-2 border-ink bg-aged p-3">
      <div class="font-mono text-[11px] font-bold text-graphite uppercase">Mejor racha</div>
      <div class="flex items-center gap-1.5 font-display text-2xl font-black">
        <FireIcon size={20} weight="fill" class={summary.totals.bestStreak ? 'text-signal' : 'text-graphite'} />
        {summary.totals.bestStreak?.streak ?? 0}
      </div>
      <div class="truncate font-mono text-[11px] text-graphite">{summary.totals.bestStreak?.label ?? '—'}</div>
    </div>
  </div>

  <!-- Completar la letra -->
  <div class="space-y-2">
    <h3 class="font-display text-lg font-black italic">Completar la letra</h3>
    {#if summary.songs.length === 0}
      <p class="font-mono text-xs text-graphite">
        Aún no has terminado ninguna canción.
        <button type="button" class="font-bold text-signal underline-offset-2 hover:underline" onclick={onsongs}>
          Elige una
        </button>
      </p>
    {:else}
      <ol class="border-2 border-ink">
        {#each summary.songs as song, i (song.artist + song.title)}
          {@const playableSong = playable(song)}
          <li class="flex items-center gap-3 border-b border-ink/20 px-3 py-2 last:border-b-0">
            <span class="w-6 shrink-0 text-right font-mono text-xs font-bold text-graphite">{i + 1}</span>
            {#if i === 0}<TrophyIcon size={16} weight="fill" class="shrink-0 text-signal" />{/if}
            <span class="min-w-0 flex-1">
              <span class="block truncate font-display text-sm font-bold italic">{song.title}</span>
              <span class="block truncate font-mono text-[11px] text-graphite">{song.artist}</span>
            </span>
            <span class="shrink-0 font-mono text-sm font-extrabold">{fmt(song.best)}</span>
            {#if playableSong}
              <button
                type="button"
                class="tactile-btn flex h-8 w-8 shrink-0 items-center justify-center bg-cream"
                title="Jugarla otra vez"
                aria-label="Jugar otra vez {song.title}"
                onclick={() => onplay(playableSong)}
              >
                <PlayIcon size={14} weight="fill" />
              </button>
            {/if}
          </li>
        {/each}
      </ol>
    {/if}
  </div>

  <!-- Adivina la canción -->
  <div class="space-y-2">
    <h3 class="font-display text-lg font-black italic">Adivina la canción</h3>
    {#if summary.categories.length === 0}
      <p class="font-mono text-xs text-graphite">
        Aún no has jugado a adivinar.
        <button type="button" class="font-bold text-signal underline-offset-2 hover:underline" onclick={onguess}>
          Prueba
        </button>
      </p>
    {:else}
      <ul class="border-2 border-ink">
        {#each summary.categories as c (c.label)}
          <li class="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-ink/20 px-3 py-2 last:border-b-0">
            <!-- En móvil, el nombre en su propia línea para que no se corte -->
            <span class="w-full truncate font-display text-sm font-bold italic sm:w-auto sm:min-w-0 sm:flex-1">
              {c.label}
            </span>
            <span class="flex items-center gap-1 font-mono text-xs" title="Mejor racha">
              <FireIcon size={14} weight="fill" class={c.bestStreak > 0 ? 'text-signal' : 'text-graphite'} />
              {c.bestStreak}
            </span>
            <span class="font-mono text-xs text-graphite" title="Acertadas">{c.won}/{c.played} ({c.percent}%)</span>
            <span class="ml-auto text-right font-mono text-sm font-extrabold sm:ml-0 sm:w-20">{fmt(c.points)} pts</span>
          </li>
        {/each}
      </ul>
    {/if}
  </div>
</section>
