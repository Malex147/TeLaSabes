<script lang="ts">
  import GearSixIcon from 'phosphor-svelte/lib/GearSixIcon'
  import IconContext from 'phosphor-svelte/lib/IconContext'
  import WifiSlashIcon from 'phosphor-svelte/lib/WifiSlashIcon'
  import type { Song } from './lib/core'
  import GameScreen from './lib/components/GameScreen.svelte'
  import GuessScreen from './lib/components/GuessScreen.svelte'
  import HomeScreen from './lib/components/HomeScreen.svelte'
  import RecordsScreen from './lib/components/RecordsScreen.svelte'
  import SongsScreen from './lib/components/SongsScreen.svelte'
  import SettingsDialog from './lib/components/SettingsDialog.svelte'
  import ThemeToggle from './lib/components/ThemeToggle.svelte'
  import { recent, saved } from './lib/library/library.svelte'
  import { network } from './lib/network.svelte'
  import { roulette } from './lib/random/roulette.svelte'
  import { router } from './lib/router/router.svelte'
  import type { Route, SongsTab } from './lib/router/routes'

  let song = $state<Song | null>(null)
  // La pantalla sale de la dirección (#/adivinar...): así funciona el botón atrás
  const view = $derived(router.route.view)
  const go = (route: Route) => router.go(route)

  // Última pestaña de Canciones, para volver a ella desde el menú
  let songsTab = $state<SongsTab>('search')
  $effect(() => {
    if (router.route.view === 'songs') songsTab = router.route.tab
  })
  function openSongs(tab: SongsTab) {
    go({ view: 'songs', tab })
  }

  // #/jugar sin partida (p. ej. al recargar la página): al inicio, sin dejar
  // en el historial una entrada que no lleva a nada
  $effect(() => {
    if (view === 'play' && !song) router.go({ view: 'home' }, { replace: true })
  })

  let settingsDialog: SettingsDialog

  function play(newSong: Song) {
    // Copia "limpia" de la canción: si viene de una lista reactiva, $state.snapshot
    // la convierte en un objeto normal que no cambia aunque cambie la lista.
    song = $state.snapshot(newSong)
    recent.add(song)
    go({ view: 'play' })
  }

  /** 🎲 desde la partida: otra canción al azar con los filtros de la ruleta */
  async function playRandom() {
    const next = await roulette.spin(song?.title)
    if (next) play(next)
  }

  const tabs: { id: Exclude<Route['view'], 'home'>; label: string; route: () => Route }[] = [
    { id: 'play', label: 'Jugar', route: () => ({ view: 'play' }) },
    { id: 'guess', label: 'Adivinar', route: () => ({ view: 'guess' }) },
    { id: 'songs', label: 'Canciones', route: () => ({ view: 'songs', tab: songsTab }) },
    { id: 'records', label: 'Récords', route: () => ({ view: 'records' }) },
  ]
</script>

<!-- Estilo de todos los iconos (Phosphor): trazo grueso, como los bordes de la app.
     Son decorativos: los botones ya dicen lo que hacen con aria-label o con su texto. -->
<IconContext values={{ weight: 'bold', 'aria-hidden': 'true' }}>
  <main class="mx-auto flex max-w-5xl flex-col gap-5 p-4 sm:p-6">
    <!--
    En móvil las pestañas bajan a una fila propia (order-last + w-full);
    desde sm se ponen en la misma fila, a la derecha (sm:ml-auto).
  -->
    <header class="flex flex-wrap items-center justify-between gap-3">
      <h1 class="font-display text-2xl font-black italic sm:text-3xl">
        <button
          type="button"
          class="text-left hover:opacity-80"
          title="Ir al inicio"
          onclick={() => go({ view: 'home' })}
        >
          ¿Te la <span class="text-signal">sabes</span>?
        </button>
      </h1>

      <nav
        class="order-last flex w-full border-2 border-ink bg-cream shadow-[3px_3px_0_var(--shadow-ink)] sm:order-none sm:ml-auto sm:w-auto"
      >
        {#each tabs as tab (tab.id)}
          <button
            type="button"
            class={[
              'flex-1 px-1 py-1.5 text-xs font-extrabold tracking-wide uppercase transition disabled:opacity-40 sm:flex-none sm:px-4 sm:tracking-wider',
              view === tab.id ? 'bg-ink text-cream' : 'hover:bg-aged',
            ]}
            disabled={tab.id === 'play' && !song}
            onclick={() => go(tab.route())}
          >
            {tab.label}
          </button>
        {/each}
      </nav>

      <div class="flex items-center gap-3">
        <button
          type="button"
          class="tactile-btn flex h-9 w-9 items-center justify-center bg-cream"
          title="Ajustes"
          aria-label="Ajustes"
          onclick={() => settingsDialog.open()}
        >
          <GearSixIcon size={20} />
        </button>
        <ThemeToggle />
      </div>
    </header>

    {#if !network.online}
      <!-- role="status": los lectores de pantalla lo anuncian al aparecer -->
      <div
        role="status"
        class="flex items-start gap-2.5 border-2 border-ink bg-amber-300 px-3 py-2 text-sm text-[#161514] shadow-[3px_3px_0_var(--shadow-ink)]"
      >
        <WifiSlashIcon size={20} class="mt-0.5 shrink-0" />
        <p>
          <strong>Sin conexión.</strong>
          {#if saved.items.length > 0}
            Puedes jugar tus canciones guardadas y pegar letras;
          {:else}
            Puedes pegar una letra a mano;
          {/if}
          buscar, las canciones al azar y Adivinar necesitan internet.
        </p>
      </div>
    {/if}

    <!--
    La partida se oculta con CSS en vez de quitarse, para no perderla al ir al
    buscador de canciones. {#key song} la crea de nuevo cuando cambia la canción.
  -->
    {#if song}
      <div class:hidden={view !== 'play'}>
        {#key song}
          <GameScreen {song} visible={view === 'play'} onrandom={playRandom} />
        {/key}
      </div>
    {/if}

    {#if view === 'home'}
      <HomeScreen
        current={song}
        oncontinue={() => go({ view: 'play' })}
        onsearch={() => openSongs('search')}
        onpaste={() => openSongs('paste')}
        onrandom={playRandom}
        onguess={() => go({ view: 'guess' })}
        onselect={play}
      />
    {/if}

    <!-- También se oculta en vez de quitarse, para no perder la ronda -->
    <div class:hidden={view !== 'guess'}>
      <GuessScreen onplay={play} />
    </div>

    <div class:hidden={view !== 'songs'}>
      <!-- Cambiar de pestaña cambia la dirección, pero sin crear entradas de "atrás" -->
      <SongsScreen
        onselect={play}
        bind:tab={() => songsTab, (tab) => router.go({ view: 'songs', tab }, { replace: true })}
      />
    </div>

    {#if view === 'records'}
      <RecordsScreen onplay={play} onsongs={() => openSongs(songsTab)} onguess={() => go({ view: 'guess' })} />
    {/if}
  </main>

  <SettingsDialog bind:this={settingsDialog} />
</IconContext>
