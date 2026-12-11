<!--
  Ventana para editar la letra entera de la partida en curso. Usa <dialog>,
  el elemento del navegador para ventanas modales: oscurece el fondo, se
  cierra con Escape y no deja tocar lo de detrás.
-->
<script lang="ts">
  import XIcon from 'phosphor-svelte/lib/XIcon'
  import { openDialog } from '../router/router.svelte'
  interface Props {
    onapply: (lyrics: string) => void
  }
  let { onapply }: Props = $props()

  let dialog: HTMLDialogElement
  let text = $state('')

  /** El padre la abre con el texto actual de la letra */
  export function open(lyrics: string) {
    text = lyrics
    openDialog(dialog) // el botón atrás la cierra
  }

  function apply(e: SubmitEvent) {
    e.preventDefault()
    if (!text.trim()) return
    onapply(text)
    dialog.close()
  }
</script>

<dialog
  bind:this={dialog}
  class="tactile-card m-auto w-[min(36rem,calc(100%-2rem))] p-5 text-ink backdrop:bg-[#161514]/70"
  aria-labelledby="edit-lyrics-title"
>
  <form class="space-y-4" onsubmit={apply}>
    <div class="flex items-center justify-between border-b-2 border-ink pb-3">
      <h3 id="edit-lyrics-title" class="font-display text-lg font-black italic">Editar letra</h3>
      <button
        type="button"
        class="border-2 border-ink bg-aged px-2 py-1 font-mono text-xs font-bold hover:bg-ink hover:text-cream"
        aria-label="Cerrar"
        onclick={() => dialog.close()}
      >
        <XIcon />
      </button>
    </div>
    <p class="text-xs font-medium text-graphite">
      Corrige o quita lo que sobre. Lo que ya has acertado y el reloj se conservan.
    </p>
    <textarea
      bind:value={text}
      rows="14"
      aria-label="Letra"
      class="w-full border-2 p-3 font-mono text-xs leading-relaxed sm:text-sm"></textarea>
    <div class="flex justify-end gap-2.5">
      <button
        type="button"
        class="tactile-btn bg-aged px-4 py-2 text-xs font-bold uppercase"
        onclick={() => dialog.close()}
      >
        Cancelar
      </button>
      <button
        type="submit"
        class="tactile-btn bg-signal px-4 py-2 text-xs font-extrabold text-[#faf6ee] uppercase"
        disabled={!text.trim()}
      >
        Guardar cambios
      </button>
    </div>
  </form>
</dialog>
