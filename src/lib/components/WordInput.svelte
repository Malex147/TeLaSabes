<!--
  El campo donde se escriben las palabras. Comprueba en cada tecla (sin Enter):
  si `onguess` dice que ha acertado, se vacía y enseña "+N" un momento.
-->
<script lang="ts">
  interface Props {
    disabled: boolean
    /** Devuelve cuántas palabras ha destapado lo escrito (0 si ninguna) */
    onguess: (text: string) => number
  }
  let { disabled, onguess }: Props = $props()

  let value = $state('')
  let badge = $state<number | null>(null)
  let input: HTMLInputElement
  let badgeTimer: ReturnType<typeof setTimeout>

  function handleInput() {
    const matched = onguess(value)
    if (matched > 0) {
      value = ''
      badge = matched
      clearTimeout(badgeTimer)
      badgeTimer = setTimeout(() => (badge = null), 900)
    }
  }

  // Los componentes pueden exportar funciones para que el padre las llame
  // (el padre usa bind:this para tener acceso a ellas).
  export function focus() {
    input?.focus()
  }

  export function clear() {
    value = ''
  }
</script>

<div class="relative flex flex-1 items-center">
  <input
    bind:this={input}
    bind:value
    oninput={handleInput}
    {disabled}
    type="text"
    autocomplete="off"
    autocapitalize="off"
    spellcheck="false"
    placeholder="Escribe una palabra de la canción…"
    class="w-full border-2 py-2.5 pr-14 pl-3 text-sm font-bold shadow-[inset_2px_2px_0_rgba(0,0,0,0.08)] disabled:opacity-60 sm:text-base"
  />
  {#if badge}
    <div
      class="pointer-events-none absolute right-2.5 border border-ink bg-signal px-2 py-0.5 font-mono text-xs font-bold text-[#faf6ee] shadow-[2px_2px_0_var(--shadow-ink)]"
    >
      +{badge}
    </div>
  {/if}
</div>
