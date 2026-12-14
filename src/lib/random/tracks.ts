/**
 * Limpia una lista de canciones de iTunes para elegir una al azar: una sola
 * versión de cada canción (la original si está) y sin directos, remixes,
 * karaokes ni recopilatorios.
 */
import { normalizeWord } from '../core'
import { cleanTitle, isCompilation } from '../services/catalog'
import type { ItunesTrack } from '../services/itunes'

/** Versiones que no queremos (se buscan solo en lo que va entre paréntesis o tras " - ") */
const UNWANTED = /\b(en vivo|en directo|directo|live|karaoke|instrumental|demo|remix|mix|a ?capp?ella|edit)\b/i

/** "Canción (En Directo) - Remastered" → ["En Directo", "Remastered"] */
function extras(title: string): string[] {
  const inBrackets = [...title.matchAll(/[([]([^)\]]*)[)\]]/g)].map((m) => m[1])
  const afterDash = title.match(/\s+-\s+(.*)$/)?.[1]
  return afterDash ? [...inBrackets, afterDash] : inBrackets
}

export function isUnwantedVersion(title: string): boolean {
  return extras(title).some((e) => UNWANTED.test(e))
}

export function uniqueSongs(tracks: ItunesTrack[]): ItunesTrack[] {
  const byTitle = new Map<string, ItunesTrack>()

  for (const t of tracks) {
    if (isCompilation(t) || isUnwantedVersion(t.title)) continue
    const key = normalizeWord(cleanTitle(t.title))
    if (!key) continue

    const kept = byTitle.get(key)
    // Preferimos la versión sin añadidos ("Arrebato" mejor que "Arrebato (Versión 2004)")
    if (!kept || (extras(kept.title).length > 0 && extras(t.title).length === 0)) byTitle.set(key, t)
  }
  return [...byTitle.values()]
}

/** "Ama, Ama, Ama y Ensancha" → ["ama", "ama", "ama", "y", "ensancha"] */
const words = (text: string) => text.split(/\s+/).map(normalizeWord).filter(Boolean)

/**
 * Las canciones de una lista cuyo título encaja con lo escrito, para sugerirlas
 * mientras se escribe. Cada palabra escrita tiene que ser el principio de alguna
 * palabra del título, en cualquier orden: "ama ensan" encuentra
 * "Ama, Ama, Ama y Ensancha el Alma". Primero van las que empiezan por lo escrito.
 */
export function matchSongs<T extends { title: string }>(songs: T[], query: string, limit = 6): T[] {
  const wanted = words(query)
  if (wanted.length === 0) return []

  const scored = songs.flatMap((song) => {
    const title = words(cleanTitle(song.title))
    const fits = wanted.every((w) => title.some((t) => t.startsWith(w)))
    return fits ? [{ song, first: title[0]?.startsWith(wanted[0]) ? 0 : 1 }] : []
  })
  // sort es estable: a igualdad, se respeta el orden de la lista
  return scored
    .sort((a, b) => a.first - b.first)
    .slice(0, limit)
    .map((s) => s.song)
}

/**
 * Entre los resultados de iTunes, la canción que buscamos (mismo título y
 * artista, aunque cambien tildes, mayúsculas o un "(Remastered)"). Sirve para
 * conseguir portada y fragmento de audio de una canción de una lista pegada.
 */
export function findTrack<T extends { title: string; artist: string }>(
  tracks: T[],
  song: { title: string; artist: string },
): T | undefined {
  const title = normalizeWord(cleanTitle(song.title))
  const artist = normalizeWord(song.artist)
  const sameArtist = (a: string) => {
    const x = normalizeWord(a)
    return x.length > 0 && artist.length > 0 && (x.includes(artist) || artist.includes(x))
  }
  const matches = tracks.filter((t) => normalizeWord(cleanTitle(t.title)) === title && sameArtist(t.artist))
  // Mejor la original, si no una versión que no sea directo ni remix, y si no, la que haya
  return (
    matches.find((t) => extras(t.title).length === 0) ?? matches.find((t) => !isUnwantedVersion(t.title)) ?? matches[0]
  )
}
