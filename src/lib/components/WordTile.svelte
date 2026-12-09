<!--
  Una casilla de palabra. Oculta muestra cuántas letras tiene (o la inicial
  si se ha pedido); destapada muestra la palabra con el color según cómo se
  destapó.
-->
<script lang="ts">
  import type { Word } from '../core'

  // Las "props" son los datos que le pasa el componente padre.
  interface Props {
    word: Word
    onclick: () => void
  }
  let { word, onclick }: Props = $props()

  // $derived: un valor que se recalcula solo cuando cambia aquello de lo que depende.
  const initial = $derived(word.text.match(/[\p{L}\p{N}]/u)?.[0]?.toUpperCase() ?? '?')
  const minWidth = $derived(Math.max(2.4, Math.min(8.5, word.norm.length * 0.62 + 1.05)))
</script>

<button
  id="word-{word.id}"
  type="button"
  class="tile font-mono text-xs sm:text-sm"
  class:hidden-tile={!word.revealed}
  class:guess={word.revealed === 'guess' || word.revealed === 'omitted'}
  class:hint={word.revealed === 'hint'}
  class:missed={word.revealed === 'giveup'}
  class:stamp={word.revealed === 'guess' || word.revealed === 'hint'}
  style:min-width="{minWidth}rem"
  disabled={!!word.revealed}
  {onclick}
>
  {#if word.revealed}
    <span class="font-sans font-bold">{word.text}</span>
  {:else if word.peeked}
    <span class="font-extrabold text-signal">{initial}</span>
    <span class="text-[10px] opacity-60">{'·'.repeat(Math.max(1, word.norm.length - 1))}</span>
  {:else}
    <span class="text-[10px] opacity-65">{word.norm.length}</span>
  {/if}
</button>

<!-- Los estilos de un componente solo afectan a ese componente -->
<style>
  .tile {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0.25rem 0.625rem;
    font-weight: 600;
    border: 1.5px solid var(--border-ink);
    box-shadow: 2px 2px 0 var(--shadow-ink);
    user-select: none;
    transition:
      transform 0.12s ease,
      background-color 0.12s ease;
  }

  .hidden-tile {
    background-color: var(--tile-hidden);
    color: var(--graphite);
    cursor: pointer;
  }
  .hidden-tile:hover {
    background-color: var(--tile-hidden-hover);
    border-color: var(--signal);
    color: var(--ink);
    transform: translateY(-1px);
  }

  .guess {
    background-color: var(--tile-guess);
    color: var(--ink);
  }
  .hint {
    background-color: var(--tile-hint-bg);
    border-color: var(--tile-hint-border);
    box-shadow: 2px 2px 0 var(--tile-hint-border);
    color: var(--tile-hint-text);
  }
  .missed {
    background-color: var(--tile-missed-bg);
    border-color: var(--tile-missed-border);
    box-shadow: 2px 2px 0 var(--tile-missed-border);
    color: var(--tile-missed-text);
    text-decoration: underline dotted;
  }

  .stamp {
    animation: stamp 0.32s cubic-bezier(0.22, 1, 0.36, 1);
  }
  @keyframes stamp {
    0% {
      transform: scale(1.18) rotate(-2deg);
      background-color: var(--signal);
      color: #faf6ee;
    }
    65% {
      transform: scale(0.96) rotate(0.5deg);
    }
    100% {
      transform: none;
    }
  }
</style>
