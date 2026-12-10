<!--
  Reproductor del modo "por sonido": toca el principio del fragmento hasta
  `seconds` segundos y para. La barra enseña lo desbloqueado (relleno), lo
  que aún no (casi vacío) y por dónde va (naranja).
-->
<script lang="ts">
  import PlayIcon from 'phosphor-svelte/lib/PlayIcon'
  import StopIcon from 'phosphor-svelte/lib/StopIcon'
  interface Props {
    src: string
    /** Segundos que se pueden escuchar ahora */
    seconds: number
    /** Duración de toda la barra (la última pista) */
    max: number
    /** Dónde poner las marcas de cada pista */
    steps: number[]
  }
  let { src, seconds, max, steps }: Props = $props()

  let audio: HTMLAudioElement
  let playing = $state(false)
  let position = $state(0)
  let loaded = $state(false)
  let failed = $state(false)
  let frame = 0
  let timer: ReturnType<typeof setTimeout> | undefined

  // Para cortar a tiempo usamos un temporizador con lo que falta. Al saltar,
  // comprueba por dónde va el audio: si se ha atascado cargando, vuelve a
  // esperar lo que quede. (El evento timeupdate del <audio> solo salta unas 4
  // veces por segundo y se pasaría de largo.)
  function scheduleStop() {
    const remaining = seconds - audio.currentTime
    if (remaining <= 0.02 || audio.ended) stop()
    else timer = setTimeout(scheduleStop, remaining * 1000)
  }

  // requestAnimationFrame llama a `draw` en cada fotograma: solo mueve la barra
  function draw() {
    position = Math.min(audio.currentTime, seconds)
    frame = requestAnimationFrame(draw)
  }

  export async function play() {
    stop()
    audio.currentTime = 0
    position = 0
    try {
      await audio.play()
    } catch (error) {
      // NotAllowedError: el navegador no deja sonar sin un clic; basta con pulsar ▶
      if ((error as DOMException).name !== 'NotAllowedError') failed = true
      return
    }
    playing = true
    scheduleStop()
    frame = requestAnimationFrame(draw)
  }

  function stop() {
    clearTimeout(timer)
    cancelAnimationFrame(frame)
    if (audio) {
      audio.pause()
      position = Math.min(audio.currentTime, seconds) // la barra acaba donde se ha parado
    }
    playing = false
  }

  // Al quitar el componente (nueva ronda, cambiar de pantalla), que no siga sonando
  $effect(() => stop)

  const percent = (s: number) => `${Math.min(100, (s / max) * 100)}%`
</script>

<audio bind:this={audio} {src} preload="auto" oncanplay={() => (loaded = true)} onerror={() => (failed = true)}></audio>

{#if failed}
  <p class="font-mono text-xs text-signal">No se ha podido cargar el audio de esta canción.</p>
{:else}
  <div class="flex items-center gap-3">
    <button
      type="button"
      class="tactile-btn flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-signal text-lg text-[#faf6ee]"
      aria-label={playing ? 'Parar' : `Escuchar ${seconds} s`}
      onclick={() => (playing ? stop() : play())}
    >
      {#if playing}<StopIcon size={20} weight="fill" />{:else}<PlayIcon size={20} weight="fill" />{/if}
    </button>

    <div class="relative h-8 flex-1 overflow-hidden border-2 border-ink bg-ink/10" aria-hidden="true">
      <div
        class="absolute inset-y-0 left-0 bg-ink/30 transition-[width] duration-300"
        style:width={percent(seconds)}
      ></div>
      <div class="absolute inset-y-0 left-0 bg-signal" style:width={percent(position)}></div>
      {#each steps as s (s)}
        <div class="absolute inset-y-0 w-px bg-ink/40" style:left={percent(s)}></div>
      {/each}
    </div>

    <span class="w-12 shrink-0 text-right font-mono text-sm font-bold">{seconds} s</span>
  </div>
  {#if !loaded}
    <p class="font-mono text-[11px] text-graphite">Cargando audio…</p>
  {/if}
{/if}
