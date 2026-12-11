/**
 * La mejor puntuación de cada canción en "completar la letra". Datos y
 * funciones normales, para poder probarlos; songRecords.svelte.ts los guarda.
 */
import { normalizeWord } from '../core'

export interface SongRecord {
  title: string
  artist: string
  best: number
}

export type SongRecords = Record<string, SongRecord>

/** La misma canción aunque cambien tildes o mayúsculas: "extremoduro_salir" */
export const songRecordKey = (song: { title: string; artist: string }) =>
  `${normalizeWord(song.artist)}_${normalizeWord(song.title)}`

/**
 * Apunta una puntuación. Devuelve los récords nuevos (no cambia los de entrada),
 * el récord que había antes (null si es la primera vez) y si se ha batido.
 */
export function addScore(
  records: SongRecords,
  song: { title: string; artist: string },
  points: number,
): { records: SongRecords; previousBest: number | null; newBest: boolean } {
  const key = songRecordKey(song)
  const previousBest = records[key]?.best ?? null
  const newBest = previousBest === null || points > previousBest
  if (!newBest) return { records, previousBest, newBest }
  return {
    records: { ...records, [key]: { title: song.title, artist: song.artist, best: points } },
    previousBest,
    newBest,
  }
}

export function parseSongRecords(json: string | null): SongRecords {
  let data: unknown
  try {
    data = JSON.parse(json ?? '{}')
  } catch {
    return {}
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) return {}

  const records: SongRecords = {}
  for (const [key, value] of Object.entries(data)) {
    if (typeof value !== 'object' || value === null) continue
    const r = value as Partial<SongRecord>
    if (typeof r.title === 'string' && typeof r.artist === 'string' && Number.isInteger(r.best)) {
      records[key] = { title: r.title, artist: r.artist, best: r.best! }
    }
  }
  return records
}
