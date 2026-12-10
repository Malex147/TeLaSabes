<!--
  Menú del reloj (lo abre y lo cierra el marcador): elegir cronómetro o cuenta atrás y la duración.
  Al aplicar un cambio el reloj se pone a cero y arranca con la siguiente
  palabra que se escriba.
-->
<script lang="ts">
  import XIcon from 'phosphor-svelte/lib/XIcon'
  import type { TimerMode } from '../core'
  import { formatTime } from '../format'

  interface Props {
    mode: TimerMode
    duration: number
    onapply: (mode: TimerMode, duration: number) => void
    onclose: () => void
  }
  let { mode, duration, onapply, onclose }: Props = $props()

  const PRESETS = [60, 120, 180, 300, 600]

  // Valores del formulario, empezando por la configuración actual
  // svelte-ignore state_referenced_locally
  let minutes = $state(Math.floor(duration / 60))
  // svelte-ignore state_referenced_locally
  let seconds = $state(duration % 60)

  function applyCustom() {
    const m = Math.max(0, Math.min(99, Math.floor(minutes) || 0))
    const s = Math.max(0, Math.min(59, Math.floor(seconds) || 0))
    onapply('countdown', Math.max(10, m * 60 + s))
  }
</script>

<div
  class="tactile-card absolute top-full right-0 z-50 mt-2 w-72 space-y-3.5 p-4 text-ink"
  role="dialog"
  aria-label="Configurar el reloj"
>
  <div class="flex items-center justify-between border-b-2 border-ink pb-2">
    <span class="font-mono text-xs font-bold uppercase">Reloj</span>
    <button
      type="button"
      class="border border-ink px-1.5 py-0.5 font-mono text-xs font-bold hover:bg-ink hover:text-cream"
      aria-label="Cerrar"
      onclick={onclose}
    >
      <XIcon />
    </button>
  </div>

  <div class="grid grid-cols-2 gap-1.5 border-2 border-ink bg-aged p-1">
    {#each [['stopwatch', 'Cronómetro'], ['countdown', 'Cuenta atrás']] as [value, label] (value)}
      <button
        type="button"
        class={[
          'py-1.5 text-xs font-extrabold tracking-wider uppercase transition',
          mode === value ? 'bg-ink text-cream' : 'hover:bg-cream',
        ]}
        onclick={() => onapply(value as TimerMode, duration)}
      >
        {label}
      </button>
    {/each}
  </div>

  <div class="space-y-3 pt-1" class:opacity-50={mode === 'stopwatch'}>
    <div>
      <span class="mb-1.5 block font-mono text-[10px] font-bold text-graphite uppercase">Duración</span>
      <div class="grid grid-cols-5 gap-1.5">
        {#each PRESETS as preset (preset)}
          <button
            type="button"
            class={[
              'border-2 border-ink py-1 font-mono text-xs font-bold transition hover:bg-signal hover:text-[#faf6ee]',
              mode === 'countdown' && duration === preset ? 'bg-signal text-[#faf6ee]' : 'bg-cream',
            ]}
            onclick={() => onapply('countdown', preset)}
          >
            {formatTime(preset).replace(/^0/, '')}
          </button>
        {/each}
      </div>
    </div>

    <form
      class="flex items-center gap-1.5"
      onsubmit={(e) => {
        e.preventDefault()
        applyCustom()
      }}
    >
      <input
        type="number"
        min="0"
        max="99"
        bind:value={minutes}
        aria-label="Minutos"
        class="w-full border-2 px-2 py-1.5 text-center font-mono text-xs font-bold"
      />
      <span class="font-mono font-bold">:</span>
      <input
        type="number"
        min="0"
        max="59"
        bind:value={seconds}
        aria-label="Segundos"
        class="w-full border-2 px-2 py-1.5 text-center font-mono text-xs font-bold"
      />
      <button
        type="submit"
        class="tactile-btn shrink-0 bg-signal px-3 py-1.5 font-mono text-xs font-bold text-[#faf6ee] uppercase"
      >
        Usar
      </button>
    </form>
  </div>
</div>
