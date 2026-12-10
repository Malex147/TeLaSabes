<!--
  El campo donde se escriben las palabras. Comprueba en cada tecla (sin Enter):
  si `onguess` dice que ha acertado, se vacía y enseña "+N" un momento.
  Si lo escrito puede ser el principio de una palabra más larga ("de" →
  "dejar"), espera un poco antes de comprobar. Enter comprueba ya.
-->
<script lang="ts">
  interface Props {
    disabled: boolean
    /** Devuelve cuántas palabras ha destapado lo escrito (0 si ninguna) */
    onguess: (text: string) => number
    /** true si conviene esperar porque puede que el jugador siga escribiendo */
    shouldwait: (text: string) => boolean
  }
  let { disabled, onguess, shouldwait }: Props = $props()

  /** Cuánto se espera (ms) cuando la palabra puede seguir */
  const WAIT = 700

  let value = $state('')
  let badge = $state<number | null>(null)
  let input: HTMLInputElement
  let badgeTimer: ReturnType<typeof setTimeout>
  let waitTimer: ReturnType<typeof setTimeout> | undefined
  let waiting = $state(false)

  function handleInput() {
    stopWaiting()
    if (shouldwait(value)) {
      waiting = true
      waitTimer = setTimeout(check, WAIT)
    } else {
      check()
    }
  }

  function handleKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      event.preventDefault()
      stopWaiting()
      check()
    }
  }

  function stopWaiting() {
    clearTimeout(waitTimer)
    waiting = false
  }

  function check() {
    waiting = false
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
    stopWaiting()
    value = ''
  }

  // Al desmontar el componente (cambiar de canción), cancelar la espera
  $effect(() => stopWaiting)
</script>

<div class="relative flex flex-1 items-center">
  <input
    bind:this={input}
    bind:value
    oninput={handleInput}
    onkeydown={handleKeydown}
    {disabled}
    type="text"
    autocomplete="off"
    autocapitalize="off"
    spellcheck="false"
    placeholder="Escribe una palabra de la canción…"
    class="w-full border-2 py-2.5 pr-14 pl-3 text-sm font-bold shadow-[inset_2px_2px_0_rgba(0,0,0,0.08)] disabled:opacity-60 sm:text-base"
  />
  {#if waiting}
    <!-- Rayita que se llena mientras espera; --wait la usa la animación -->
    <div
      class="wait-bar pointer-events-none absolute inset-x-0.5 bottom-0.5 h-0.5 bg-signal"
      style:--wait="{WAIT}ms"
    ></div>
  {/if}
  {#if badge}
    <div
      class="pointer-events-none absolute right-2.5 border border-ink bg-signal px-2 py-0.5 font-mono text-xs font-bold text-[#faf6ee] shadow-[2px_2px_0_var(--shadow-ink)]"
    >
      +{badge}
    </div>
  {/if}
</div>

<style>
  .wait-bar {
    transform-origin: left;
    animation: fill var(--wait) linear forwards;
  }
  @keyframes fill {
    from {
      transform: scaleX(0);
    }
    to {
      transform: scaleX(1);
    }
  }
</style>
