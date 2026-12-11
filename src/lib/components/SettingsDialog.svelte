<!-- Ventana de ajustes. Los cambios se guardan solos (ver settings.svelte.ts). -->
<script lang="ts">
  import XIcon from 'phosphor-svelte/lib/XIcon'
  import { openDialog } from '../router/router.svelte'
  import { formatTime } from '../format'
  import { settings } from '../settings/settings.svelte'

  let dialog: HTMLDialogElement

  export function open() {
    openDialog(dialog) // el botón atrás la cierra
  }

  const vocalOptions = [
    {
      value: 'flexible',
      label: 'Flexibles',
      help: 'Las expresiones como "yeah", "oh" o "lalala" se aciertan con cualquier variante: "yeaah" vale por "yeah".',
    },
    {
      value: 'omit',
      label: 'Omitirlas',
      help: 'Aparecen ya destapadas y no cuentan para el total.',
    },
  ] as const

  const durations = [60, 120, 180, 300, 600]
</script>

<dialog
  bind:this={dialog}
  class="m-auto w-[min(32rem,calc(100%-2rem))] border-2 border-ink bg-paper p-0 text-ink shadow-[6px_6px_0_var(--shadow-ink)] backdrop:bg-black/50"
>
  <div class="space-y-5 p-5">
    <div class="flex items-center justify-between gap-3">
      <h2 class="font-display text-xl font-black italic">Ajustes</h2>
      <button
        type="button"
        class="tactile-btn bg-cream px-2 py-1 text-sm"
        aria-label="Cerrar"
        onclick={() => dialog.close()}
      >
        <XIcon />
      </button>
    </div>

    <fieldset class="space-y-2">
      <legend class="mb-2 font-mono text-[11px] font-bold uppercase">Expresiones vocales</legend>
      {#each vocalOptions as option (option.value)}
        <label
          class={[
            'flex cursor-pointer gap-3 border-2 p-3',
            settings.vocalMode === option.value ? 'border-signal bg-cream' : 'border-ink/30',
          ]}
        >
          <!-- bind:group: todos los radios comparten la variable; se guarda el value del marcado -->
          <input
            type="radio"
            name="vocal"
            value={option.value}
            bind:group={settings.vocalMode}
            class="mt-1 accent-[#ff4f18]"
          />
          <span>
            <span class="block text-sm font-extrabold">{option.label}</span>
            <span class="block text-xs text-graphite">{option.help}</span>
          </span>
        </label>
      {/each}
      <p class="text-xs text-graphite">Se aplica también a la partida en curso.</p>
    </fieldset>

    <fieldset class="space-y-2">
      <legend class="mb-2 font-mono text-[11px] font-bold uppercase">Reloj al empezar</legend>
      <div class="flex flex-wrap gap-2">
        <select bind:value={settings.timerMode} class="border-2 px-3 py-2 text-sm font-bold">
          <option value="stopwatch">Cronómetro</option>
          <option value="countdown">Cuenta atrás</option>
        </select>
        {#if settings.timerMode === 'countdown'}
          <select bind:value={settings.countdownDuration} class="border-2 px-3 py-2 text-sm font-bold">
            {#if !durations.includes(settings.countdownDuration)}
              <option value={settings.countdownDuration}>{formatTime(settings.countdownDuration)}</option>
            {/if}
            {#each durations as d (d)}
              <option value={d}>{formatTime(d)}</option>
            {/each}
          </select>
        {/if}
      </div>
      <p class="text-xs text-graphite">
        También se recuerda lo que elijas en el reloj de la partida. Se aplica a la siguiente canción.
      </p>
    </fieldset>
  </div>
</dialog>
