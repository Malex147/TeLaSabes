<script lang="ts">
  import GearSixIcon from 'phosphor-svelte/lib/GearSixIcon'
  import IconContext from 'phosphor-svelte/lib/IconContext'
  import type { Song } from './lib/core'
  import GameScreen from './lib/components/GameScreen.svelte'
  import GuessScreen from './lib/components/GuessScreen.svelte'
  import HomeScreen from './lib/components/HomeScreen.svelte'
  import SongsScreen from './lib/components/SongsScreen.svelte'
  import SettingsDialog from './lib/components/SettingsDialog.svelte'
  import ThemeToggle from './lib/components/ThemeToggle.svelte'
  import { recent } from './lib/library/library.svelte'
  import { roulette } from './lib/random/roulette.svelte'

  type View = 'home' | 'play' | 'guess' | 'songs'

  let song = $state<Song | null>(null)
  let view = $state<View>('home')
  let songsTab = $state<'search' | 'random' | 'saved' | 'paste'>('search')

  function openSongs(tab: typeof songsTab) {
    songsTab = tab
    view = 'songs'
  }
  let settingsDialog: SettingsDialog

  function play(newSong: Song) {
    // Copia "limpia" de la canción: si viene de una lista reactiva, $state.snapshot
    // la convierte en un objeto normal que no cambia aunque cambie la lista.
    song = $state.snapshot(newSong)
    recent.add(song)
    view = 'play'
  }

  /** 🎲 desde la partida: otra canción al azar con los filtros de la ruleta */
  async function playRandom() {
    const next = await roulette.spin(song?.title)
    if (next) play(next)
  }

  const tabs: { id: Exclude<View, 'home'>; label: string }[] = [
    { id: 'play', label: 'Jugar' },
    { id: 'guess', label: 'Adivinar' },
    { id: 'songs', label: 'Canciones' },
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
        <button type="button" class="text-left hover:opacity-80" title="Ir al inicio" onclick={() => (view = 'home')}>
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
              'flex-1 px-3 py-1.5 text-xs font-extrabold tracking-wider uppercase transition disabled:opacity-40 sm:flex-none sm:px-4',
              view === tab.id ? 'bg-ink text-cream' : 'hover:bg-aged',
            ]}
            disabled={tab.id === 'play' && !song}
            onclick={() => (view = tab.id)}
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
        oncontinue={() => (view = 'play')}
        onsearch={() => openSongs('search')}
        onpaste={() => openSongs('paste')}
        onrandom={playRandom}
        onguess={() => (view = 'guess')}
        onselect={play}
      />
    {/if}

    <!-- También se oculta en vez de quitarse, para no perder la ronda -->
    <div class:hidden={view !== 'guess'}>
      <GuessScreen onplay={play} />
    </div>

    <div class:hidden={view !== 'songs'}>
      <SongsScreen onselect={play} bind:tab={songsTab} />
    </div>
  </main>

  <SettingsDialog bind:this={settingsDialog} />
</IconContext>
