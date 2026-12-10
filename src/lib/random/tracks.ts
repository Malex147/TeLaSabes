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
