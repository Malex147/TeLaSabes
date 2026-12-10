/**
 * La ruleta de canción aleatoria, compartida por toda la app: el panel de
 * Canciones y el botón 🎲 de la partida usan el mismo estado. Los filtros
 * (modo, idioma, estilo y artista) están en los ajustes, así se recuerdan.
 *
 * Dos modos, los dos con canciones de iTunes (que traen fragmento de audio):
 * - Por estilo: se eligen artistas al azar de la lista de semillas.
 * - De un artista: una canción al azar de todas las suyas.
 * La letra se busca después, solo para las candidatas elegidas.
 */
import { normalizeWord, type Song } from '../core'
import { saved } from '../library/library.svelte'
import { cleanTitle, resolveLyrics } from '../services/catalog'
import { artistTracks, searchItunes, type ItunesTrack } from '../services/itunes'
import { settings } from '../settings/settings.svelte'
import { pickSeeds } from './seeds'
import { uniqueSongs } from './tracks'

/** Cuántos artistas de la lista probar en el modo por estilo */
const SEED_ATTEMPTS = 6
/** Cuántas canciones de cada búsqueda probar antes de pasar a otra */
const TRACKS_PER_SEED = 2
/** Cuántas canciones del artista probar hasta encontrar una con letra */
const ARTIST_ATTEMPTS = 6
/** Letras más cortas suelen ser fragmentos o instrumentales */
const MIN_LYRICS = 85

const pickOne = <T>(list: T[]): T => list[Math.floor(Math.random() * list.length)]

/** Copia barajada (algoritmo de Fisher-Yates) */
function shuffled<T>(list: T[]): T[] {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

const titleKey = (title: string) => normalizeWord(cleanTitle(title))

function createRoulette() {
  let spinning = $state(false)
  let status = $state('')

  /** La primera de las candidatas cuya letra encontremos */
  async function firstWithLyrics(candidates: ItunesTrack[]): Promise<Song | null> {
    for (const t of candidates) {
      status = `Buscando la letra de «${t.title}»…`
      const lyrics = await resolveLyrics({ ...t, lyrics: null })
      if (lyrics && lyrics.trim().length > MIN_LYRICS) {
        return { title: t.title, artist: t.artist, cover: t.cover, preview: t.preview, lyrics }
      }
    }
    return null
  }

  /** Qué canciones valen: no la que se está jugando y, si se pide, con audio */
  type Wanted = (t: { title: string; preview?: string }) => boolean

  async function fromStyle(wanted: Wanted): Promise<Song | null> {
    for (const seed of pickSeeds(settings.randomLang, settings.randomGenre, SEED_ATTEMPTS)) {
      status = `Buscando algo de ${seed}…`
      const tracks = uniqueSongs(await searchItunes(seed.toLowerCase())).filter(wanted)
      const song = await firstWithLyrics(shuffled(tracks).slice(0, TRACKS_PER_SEED))
      if (song) return song
    }
    return null
  }

  async function fromArtist(artist: { id: number; name: string }, wanted: Wanted): Promise<Song | null> {
    status = `Buscando canciones de ${artist.name}…`
    const tracks = uniqueSongs(await artistTracks(String(artist.id))).filter(wanted)
    return firstWithLyrics(shuffled(tracks).slice(0, ARTIST_ATTEMPTS))
  }

  /**
   * Busca una canción al azar con los filtros actuales. Si no hay conexión o
   * no encuentra nada, prueba con una de las guardadas. Devuelve null si no
   * consigue ninguna. `currentTitle` evita repetir la canción que se está jugando.
   * Con `needPreview` solo elige canciones con fragmento de audio.
   */
  async function spin(currentTitle = '', { needPreview = false } = {}): Promise<Song | null> {
    if (spinning) return null
    spinning = true
    const current = titleKey(currentTitle)
    const artist = settings.randomMode === 'artist' ? settings.randomArtist : null
    const wanted: Wanted = (t) => titleKey(t.title) !== current && (!needPreview || !!t.preview)

    try {
      const song = artist ? await fromArtist(artist, wanted) : await fromStyle(wanted)
      if (song) {
        status = ''
        return song
      }

      // Plan B: una de las guardadas (del artista, si se ha elegido uno)
      const sameArtist = (s: Song) => !artist || normalizeWord(s.artist) === normalizeWord(artist.name)
      const fromSaved = saved.items.filter((s) => wanted(s) && sameArtist(s))
      if (fromSaved.length > 0) {
        status = 'No he podido buscar en internet; te pongo una de tus guardadas.'
        return $state.snapshot(pickOne(fromSaved))
      }

      status = artist
        ? `No he encontrado letras de ${artist.name}. Revisa la conexión o prueba con otro artista.`
        : 'No he encontrado ninguna canción. Revisa la conexión o prueba otros filtros.'
      return null
    } finally {
      spinning = false
    }
  }

  return {
    /** false en el modo artista mientras no se haya elegido uno */
    get ready() {
      return settings.randomMode === 'style' || settings.randomArtist !== null
    },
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
