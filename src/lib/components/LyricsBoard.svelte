<!--
  La hoja con la letra: una fila por verso, numerada, con sus casillas.
  En modo recortar, el número de cada verso se cambia por un botón ✕ para
  quitar esa línea.
-->
<script lang="ts">
  import XIcon from 'phosphor-svelte/lib/XIcon'
  import type { Line, Word } from '../core'
  import WordTile from './WordTile.svelte'

  interface Props {
    lines: Line[]
    words: Word[]
    onwordclick: (wordId: number) => void
    trimming?: boolean
    onremoveline?: (sourceIndex: number) => void
  }
  let { lines, words, onwordclick, trimming = false, onremoveline }: Props = $props()

  // Número de verso de cada línea (los saltos no cuentan)
  const verseNumbers = $derived.by(() => {
    let n = 0
    return lines.map((line) => (line.kind === 'verse' ? ++n : 0))
  })
</script>

<div class="space-y-3">
  {#each lines as line, i (i)}
    {#if line.kind === 'break'}
      <div class="h-3"></div>
    {:else}
      {@const sourceIndex = line.sourceIndex}
      <div
        class={[
          'flex items-start gap-3 py-1 transition sm:gap-4',
          trimming &&
            '-mx-2 border border-dashed border-stamp-crimson px-2 hover:bg-rose-100/60 dark:hover:bg-rose-950/40',
        ]}
      >
        <div
          class="w-8 shrink-0 pt-1 pr-2 text-right font-mono text-[11px] font-bold text-graphite select-none sm:w-10"
        >
          {#if trimming}
            <button
              type="button"
              class="border border-ink bg-stamp-crimson px-1.5 py-0.5 text-[10px] text-[#faf6ee] shadow-[1px_1px_0_var(--shadow-ink)] hover:brightness-110"
              title="Quitar esta línea"
              aria-label="Quitar la línea {verseNumbers[i]}"
              onclick={() => onremoveline?.(sourceIndex)}
            >
              <XIcon />
            </button>
          {:else}
            {String(verseNumbers[i]).padStart(2, '0')}
          {/if}
        </div>
        <div class="flex flex-1 flex-wrap items-center gap-1.5 sm:gap-2">
          {#each line.wordIds as id (id)}
            <WordTile word={words[id]} onclick={() => onwordclick(id)} />
          {/each}
        </div>
      </div>
    {/if}
  {/each}
</div>
