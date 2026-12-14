/**
 * Puntos y récords de "Adivina la canción". Datos y funciones normales (sin
 * Svelte), como round.ts, para poder probarlos; records.svelte.ts los guarda.
 *
 * - Puntos de una ronda: 100 si se acierta a la primera pista y sin fallos.
 *   Cada pista de más resta 15 y cada fallo 10; acertar siempre da al menos 10.
 * - Racha: aciertos seguidos. Se rompe al rendirse o saltar la canción; una
 *   respuesta equivocada solo resta puntos.
 * - Récords por categoría: cada artista o estilo, por letra o por sonido.
 */
import { misses, type GuessMode, type Round } from './round'

export const MAX_POINTS = 100
export const HINT_PENALTY = 15
export const MISS_PENALTY = 10
export const MIN_POINTS = 10

export function roundPoints(round: Round): number {
  if (round.status !== 'won') return 0
  const lost = (round.shown - 1) * HINT_PENALTY + misses(round) * MISS_PENALTY
  return Math.max(MIN_POINTS, MAX_POINTS - lost)
}

/** Lo que se lleva cada categoría */
export interface CategoryRecord {
  /** Para enseñarlo: "Extremoduro · por letra" */
  label: string
  /** Aciertos seguidos ahora mismo */
  streak: number
  bestStreak: number
  played: number
  won: number
  points: number
}

export type Records = Record<string, CategoryRecord>

/** De qué se sacan las canciones: un artista, o un idioma y un estilo */
export type Source = { artistId: number } | { listId: string } | { lang: string; genre: string }

/** "lyrics|artist:15036754", "audio|list:m1abc", "audio|style:es:rock" */
export function categoryKey(mode: GuessMode, source: Source): string {
  if ('artistId' in source) return `${mode}|artist:${source.artistId}`
  if ('listId' in source) return `${mode}|list:${source.listId}`
  return `${mode}|style:${source.lang}:${source.genre}`
}

export const emptyRecord = (label: string): CategoryRecord => ({
  label,
  streak: 0,
  bestStreak: 0,
  played: 0,
  won: 0,
  points: 0,
})

/**
 * Apunta el resultado de una ronda. Devuelve los récords nuevos (no cambia los
 * de entrada) y si se ha batido la mejor racha de esa categoría.
 */
export function addResult(
  records: Records,
  key: string,
  label: string,
  result: { won: boolean; points: number },
): { records: Records; newBest: boolean } {
  const old = records[key] ?? emptyRecord(label)
  const streak = result.won ? old.streak + 1 : 0
  const record: CategoryRecord = {
    label, // el último nombre (por si el artista ha cambiado de nombre)
    streak,
    bestStreak: Math.max(old.bestStreak, streak),
    played: old.played + 1,
    won: old.won + (result.won ? 1 : 0),
    points: old.points + result.points,
  }
  return { records: { ...records, [key]: record }, newBest: streak > old.bestStreak }
}

const isCount = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 0

/** Lee los récords guardados, descartando lo que no tenga la forma esperada */
export function parseRecords(json: string | null): Records {
  let data: unknown
  try {
    data = JSON.parse(json ?? '{}')
  } catch {
    return {}
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) return {}

  const records: Records = {}
  for (const [key, value] of Object.entries(data)) {
    if (typeof value !== 'object' || value === null) continue
    const r = value as Partial<CategoryRecord>
    const counts = [r.streak, r.bestStreak, r.played, r.won, r.points]
    if (typeof r.label === 'string' && counts.every(isCount)) {
      records[key] = {
        label: r.label,
        streak: r.streak!,
        bestStreak: r.bestStreak!,
        played: r.played!,
        won: r.won!,
        points: r.points!,
      }
    }
  }
  return records
}
