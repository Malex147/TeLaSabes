/**
 * La ruleta de canción aleatoria, compartida por toda la app: el panel de
 * Canciones y el botón 🎲 de la partida usan el mismo estado. Los filtros
 * (idioma y estilo) están en los ajustes, así se recuerdan.
 */
import { normalizeWord, type Song } from '../core'
import { saved } from '../library/library.svelte'
import { settings } from '../settings/settings.svelte'
import { isCompilation, tidyTitle } from '../services/catalog'
import { searchItunes } from '../services/itunes'
import { searchLrclib } from '../services/lrclib'
import { pickSeeds } from './seeds'

/** Cuántos artistas probar antes de rendirse */
const ATTEMPTS = 6
/** Letras más cortas suelen ser fragmentos o instrumentales */
const MIN_LYRICS = 85

const pickOne = <T>(list: T[]): T => list[Math.floor(Math.random() * list.length)]

function createRoulette() {
  let spinning = $state(false)
  let status = $state('')

  /**
   * Busca una canción al azar con los filtros actuales. Si no hay conexión o
   * no encuentra nada, prueba con una de las guardadas. Devuelve null si no
   * consigue ninguna. `currentTitle` evita repetir la canción que se está jugando.
   */
  async function spin(currentTitle = ''): Promise<Song | null> {
    if (spinning) return null
    spinning = true
    const current = normalizeWord(currentTitle)

    try {
      for (const seed of pickSeeds(settings.randomLang, settings.randomGenre, ATTEMPTS)) {
        status = `Buscando algo de ${seed}…`
        const candidates = (await searchLrclib(seed.toLowerCase())).filter(
          (t) => t.lyrics.trim().length > MIN_LYRICS && !isCompilation(t) && normalizeWord(t.title) !== current,
        )
        if (candidates.length === 0) continue

        const pick = pickOne(candidates)
        const title = tidyTitle(pick.title, pick.artist)
        // Solo pedimos portada a iTunes para la elegida, para no saturarlo
        const cover = (await searchItunes(`${pick.artist} ${title}`.toLowerCase()))[0]?.cover ?? ''
        status = ''
        return { title, artist: pick.artist, cover, lyrics: pick.lyrics }
      }

      // Plan B: una de las guardadas
      const fromSaved = saved.items.filter((s) => normalizeWord(s.title) !== current)
      if (fromSaved.length > 0) {
        status = 'No he podido buscar en internet; te pongo una de tus guardadas.'
        return $state.snapshot(pickOne(fromSaved))
      }

      status = 'No he encontrado ninguna canción. Revisa la conexión o prueba otros filtros.'
      return null
    } finally {
      spinning = false
    }
  }

  return {
    get spinning() {
      return spinning
    },
    get status() {
      return status
    },
    spin,
  }
}

export const roulette = createRoulette()
