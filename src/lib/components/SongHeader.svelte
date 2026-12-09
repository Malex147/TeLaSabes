<!-- Disco con la portada (gira mientras corre el reloj), título y artista. -->
<script lang="ts">
  import type { Song } from '../core'

  interface Props {
    song: Song
    spinning: boolean
  }
  let { song, spinning }: Props = $props()

  // Si la portada falla al cargar, enseñamos el disco sin portada
  let coverFailed = $state(false)
  $effect(() => {
    void song.cover // al cambiar de portada, volver a intentarlo
    coverFailed = false
  })
</script>

<div class="flex min-w-0 items-center gap-3.5">
  <div
    class="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden border-2 border-ink bg-[#161514] shadow-[2px_2px_0_var(--shadow-ink)] sm:h-16 sm:w-16"
  >
    <div
      class="vinyl relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border-2 border-[#faf6ee]/30 sm:h-14 sm:w-14"
      class:spinning
    >
      {#if song.cover && !coverFailed}
        <img
          src={song.cover}
          alt=""
          class="h-full w-full rounded-full object-cover"
          onerror={() => (coverFailed = true)}
        />
      {:else}
        <div class="h-6 w-6 rounded-full border-2 border-[#faf6ee] bg-signal"></div>
      {/if}
      <div class="pointer-events-none absolute h-2.5 w-2.5 rounded-full border border-[#161514] bg-[#faf6ee]"></div>
    </div>
    <span
      class="absolute top-1 right-1 h-2 w-2 rounded-full border border-[#161514]"
      class:bg-signal={spinning}
      class:bg-graphite={!spinning}
    ></span>
  </div>

  <div class="min-w-0">
    <h2 class="truncate font-display text-base leading-tight font-black italic sm:text-xl">{song.title}</h2>
    <p class="truncate font-mono text-xs font-semibold text-graphite">{song.artist}</p>
  </div>
</div>

<style>
  .vinyl {
    animation: spin 5s linear infinite;
    animation-play-state: paused;
  }
  .vinyl.spinning {
    animation-play-state: running;
  }
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
</style>
