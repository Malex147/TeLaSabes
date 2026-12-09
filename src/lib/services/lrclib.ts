/**
 * LRCLIB: base de datos abierta de letras. https://lrclib.net/docs
 */
import { fetchJson, memoize } from './http'

export interface LrclibTrack {
  title: string
  artist: string
  album: string
  lyrics: string
}

interface LrclibItem {
  trackName?: string
  name?: string
  artistName?: string
  albumName?: string
  plainLyrics?: string | null
}

/** Letras más cortas que esto suelen ser basura o instrumentales */
const MIN_LYRICS_LENGTH = 40

function toTracks(items: LrclibItem[] | null): LrclibTrack[] {
  return (items ?? [])
    .filter((i) => (i.plainLyrics?.trim().length ?? 0) > MIN_LYRICS_LENGTH)
    .map((i) => ({
      title: i.trackName ?? i.name ?? '',
      artist: i.artistName ?? '',
      album: i.albumName ?? '',
      lyrics: i.plainLyrics!,
    }))
}

/** Búsqueda libre ("bohemian rhapsody queen"). Solo devuelve las que tienen letra. */
export const searchLrclib = memoize(async (query: string) => {
  return toTracks(await fetchJson<LrclibItem[]>(`https://lrclib.net/api/search?q=${encodeURIComponent(query)}`, 5500))
})

/** Busca la letra de una canción concreta por título y artista. */
export async function findLrclibLyrics(title: string, artist: string): Promise<string | null> {
  const url = `https://lrclib.net/api/search?track_name=${encodeURIComponent(title)}&artist_name=${encodeURIComponent(artist)}`
  return toTracks(await fetchJson<LrclibItem[]>(url, 5500))[0]?.lyrics ?? null
}
