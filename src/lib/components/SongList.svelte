<!-- Lista de canciones guardadas o recientes: pulsar para jugar, ✕ para quitar. -->
<script lang="ts">
  import XIcon from 'phosphor-svelte/lib/XIcon'
  import type { StoredSong } from '../library/songList'

  interface Props {
    songs: StoredSong[]
    onplay: (song: StoredSong) => void
    onremove: (song: StoredSong) => void
    removeLabel: string
  }
  let { songs, onplay, onremove, removeLabel }: Props = $props()
</script>

<ul class="space-y-2">
  {#each songs as song (song.id)}
    <li class="group flex items-center gap-2 border-2 border-ink bg-paper p-2 transition hover:bg-aged">
      <button type="button" class="flex min-w-0 flex-1 items-center gap-3 text-left" onclick={() => onplay(song)}>
        {#if song.cover}
          <img src={song.cover} alt="" class="h-10 w-10 shrink-0 border-2 border-ink object-cover" loading="lazy" />
        {:else}
          <div class="flex h-10 w-10 shrink-0 items-center justify-center border-2 border-ink bg-aged">
            <div class="h-3.5 w-3.5 rounded-full border-2 border-ink bg-signal"></div>
          </div>
        {/if}
        <div class="min-w-0">
          <div class="truncate font-display text-sm font-bold italic group-hover:text-signal">{song.title}</div>
          <div class="truncate font-mono text-xs text-graphite">{song.artist}</div>
        </div>
      </button>
      <button
        type="button"
        class="shrink-0 px-2 py-1 font-mono text-xs font-bold text-graphite transition hover:text-stamp-crimson"
        title={removeLabel}
        aria-label="{removeLabel}: {song.title}"
        onclick={() => onremove(song)}
      >
        <XIcon />
      </button>
    </li>
  {/each}
</ul>
