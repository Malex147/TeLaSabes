/**
 * La ruleta de canción aleatoria, compartida por toda la app: el panel de
 * Canciones y el botón 🎲 de la partida usan el mismo estado. Los filtros
 * (modo, idioma, estilo y artista) están en los ajustes, así se recuerdan.
 *
 * Tres modos:
 * - Por estilo: se eligen artistas al azar de la lista de semillas.
 * - De un artista: una canción al azar de todas las suyas.
 * - De una lista: una de las canciones que ha pegado el jugador (playlists/).
 * La letra se busca después, solo para las candidatas elegidas; las de una
 * lista se buscan además en iTunes para tener portada y fragmento de audio.
 */
import { normalizeWord, type Song } from '../core'
import { saved } from '../library/library.svelte'
import type { Playlist } from '../playlists/playlist'
import { playlists } from '../playlists/playlists.svelte'
import { cleanTitle, resolveLyrics } from '../services/catalog'
import { artistTracks, searchItunes, type ItunesTrack } from '../services/itunes'
import { settings } from '../settings/settings.svelte'
import { pickSeeds } from './seeds'
import { findTrack, uniqueSongs } from './tracks'

/** Cuántos artistas de la lista probar en el modo por estilo */
const SEED_ATTEMPTS = 6
/** Cuántas canciones de cada búsqueda probar antes de pasar a otra */
const TRACKS_PER_SEED = 2
/** Cuántas canciones del artista probar hasta encontrar una con letra */
const ARTIST_ATTEMPTS = 6
/** Cuántas canciones de la lista probar hasta encontrar una con letra (y audio, si hace falta) */
const LIST_ATTEMPTS = 8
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

/**
 * Las canciones de cada artista, ya limpias (sin directos, remixes...).
 * Se guardan para no descargarlas otra vez en cada ronda: las usan la
 * ruleta y las sugerencias al responder en Adivinar.
 */
const catalogs = new Map<number, Promise<ItunesTrack[]>>()

function artistSongs(artistId: number): Promise<ItunesTrack[]> {
  let catalog = catalogs.get(artistId)
  if (!catalog) {
    catalog = artistTracks(String(artistId)).then(uniqueSongs)
    // Si falla (sin conexión), no guardamos el fallo: se reintentará
    catalog.catch(() => catalogs.delete(artistId))
    catalogs.set(artistId, catalog)
  }
  return catalog
}

function createRoulette() {
  let spinning = $state(false)
  let status = $state('')
  /** Al adivinar, los mensajes no dicen qué canción ni qué artista se está probando */
  let secret = false
  let tried = 0

  /** La primera de las candidatas cuya letra encontremos */
  async function firstWithLyrics(candidates: ItunesTrack[]): Promise<Song | null> {
    for (const t of candidates) {
      tried++
      status = secret ? `Buscando una canción con letra (intento ${tried})…` : `Buscando la letra de «${t.title}»…`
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
      status = secret ? 'Buscando canciones…' : `Buscando algo de ${seed}…`
      const tracks = uniqueSongs(await searchItunes(seed.toLowerCase())).filter(wanted)
      const song = await firstWithLyrics(shuffled(tracks).slice(0, TRACKS_PER_SEED))
      if (song) return song
    }
    return null
  }

  /**
   * `notCurrent` y no `wanted`: las canciones de la lista aún no tienen audio
   * (se busca aquí, en iTunes), así que eso se comprueba después.
   */
  async function fromList(
    list: Playlist,
    notCurrent: (title: string) => boolean,
    needPreview: boolean,
  ): Promise<Song | null> {
    const candidates = shuffled(list.songs.filter((s) => notCurrent(s.title))).slice(0, LIST_ATTEMPTS)
    for (const s of candidates) {
      tried++
      status = secret ? `Buscando una canción con letra (intento ${tried})…` : `Buscando «${s.title}»…`
      // Portada y fragmento de audio, de iTunes (si no está, se juega sin ellos)
      const track = findTrack(await searchItunes(`${s.artist} ${cleanTitle(s.title)}`.toLowerCase()), s)
      if (needPreview && !track?.preview) continue
      const lyrics = await resolveLyrics({ ...s, album: '', cover: '', preview: '', lyrics: null })
      if (lyrics && lyrics.trim().length > MIN_LYRICS) {
        // Título y artista, los de la lista: así coinciden con las sugerencias al responder
        return { title: s.title, artist: s.artist, cover: track?.cover ?? '', preview: track?.preview ?? '', lyrics }
      }
    }
    return null
  }

  async function fromArtist(artist: { id: number; name: string }, wanted: Wanted): Promise<Song | null> {
    status = `Buscando canciones de ${artist.name}…`
    const tracks = (await artistSongs(artist.id)).filter(wanted)
    return firstWithLyrics(shuffled(tracks).slice(0, ARTIST_ATTEMPTS))
  }

  /**
   * Busca una canción al azar con los filtros actuales. Si no hay conexión o
   * no encuentra nada, prueba con una de las guardadas. Devuelve null si no
   * consigue ninguna. `currentTitle` evita repetir la canción que se está jugando.
   * Con `needPreview` solo elige canciones con fragmento de audio.
   * Con `hidden` los mensajes no desvelan la canción (para Adivinar).
   */
  async function spin(currentTitle = '', { needPreview = false, hidden = false } = {}): Promise<Song | null> {
    if (spinning) return null
    spinning = true
    secret = hidden
    tried = 0
    const current = titleKey(currentTitle)
    const artist = settings.randomMode === 'artist' ? settings.randomArtist : null
    const list = settings.randomMode === 'list' ? playlists.get(settings.randomList) : undefined
    const notCurrent = (title: string) => titleKey(title) !== current
    const wanted: Wanted = (t) => notCurrent(t.title) && (!needPreview || !!t.preview)

    try {
      const song = list
        ? await fromList(list, notCurrent, needPreview)
        : artist
          ? await fromArtist(artist, wanted)
          : await fromStyle(wanted)
      if (song) {
        status = ''
        return song
      }

      // Plan B: una de las guardadas (del artista o de la lista, si se ha elegido)
      const sameArtist = (s: Song) => !artist || normalizeWord(s.artist) === normalizeWord(artist.name)
      const inList = (s: Song) => !list || list.songs.some((l) => findTrack([s], l))
      const fromSaved = saved.items.filter((s) => wanted(s) && sameArtist(s) && inList(s))
      if (fromSaved.length > 0) {
        status = 'No he podido buscar en internet; te pongo una de tus guardadas.'
        return $state.snapshot(pickOne(fromSaved))
      }

      status = list
        ? `No he encontrado ${needPreview ? 'letra o audio' : 'la letra'} de las canciones que he probado de «${list.name}». Revisa la conexión o vuelve a intentarlo.`
        : artist
          ? `No he encontrado letras de ${artist.name}. Revisa la conexión o prueba con otro artista.`
          : 'No he encontrado ninguna canción. Revisa la conexión o prueba otros filtros.'
      return null
    } finally {
      spinning = false
    }
  }

  return {
    /** false en los modos artista y lista mientras no se haya elegido uno */
    get ready() {
      if (settings.randomMode === 'artist') return settings.randomArtist !== null
      if (settings.randomMode === 'list') return (playlists.get(settings.randomList)?.songs.length ?? 0) > 0
      return true
    },
    get spinning() {
      return spinning
    },
    get status() {
      return status
    },
    spin,
    artistSongs,
  }
}

export const roulette = createRoulette()
