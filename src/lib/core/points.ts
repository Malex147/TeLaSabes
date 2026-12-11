/**
 * Puntos de una partida de "completar la letra". Cuentan una vez por palabra
 * distinta: "amor" da sus puntos una vez aunque salga ocho veces en la letra.
 *
 * - Adivinada sin ayuda: +10
 * - Adivinada tras ver la inicial: +5
 * - Destapada con una pista: −10
 * - Sin acertar (al rendirse o acabarse el tiempo): 0
 * - Extra de tiempo, solo si se completa la canción: multiplica los puntos de
 *   las palabras según lo que sobre de 10 minutos. Al instante, ×2; en 5 min,
 *   ×1,5; pasados los 10 min, nada. Así crece con la canción, y si las pistas
 *   dejan los puntos en 0 o menos, el tiempo no da nada.
 */
import { elapsedSeconds, type Game } from './game'
import type { Word } from './lyrics'

export const WORD_POINTS = { guessed: 10, peeked: 5, hinted: -10 } as const
/** Segundos a partir de los que ya no hay extra de tiempo */
export const TIME_LIMIT = 600

export interface GamePoints {
  /** Palabras distintas de cada tipo */
  guessed: number
  peeked: number
  hinted: number
  /** Puntos de las palabras (sin el extra de tiempo) */
  words: number
  timeBonus: number
  total: number
}

export function gamePoints(game: Game): GamePoints {
  // Las apariciones de cada palabra, juntas ("amor", "amor", "Amor"...)
  const byNorm = new Map<string, Word[]>()
  for (const w of game.words) {
    if (w.revealed === 'omitted') continue // las expresiones vocales omitidas no cuentan
    const group = byNorm.get(w.norm)
    if (group) group.push(w)
    else byNorm.set(w.norm, [w])
  }

  let guessed = 0
  let peeked = 0
  let hinted = 0
  for (const group of byNorm.values()) {
    // Si alguna aparición se destapó con pista, la palabra "necesitó pista"
    if (group.some((w) => w.revealed === 'hint')) hinted++
    else if (group.some((w) => w.revealed === 'guess')) {
      if (group.some((w) => w.peeked)) peeked++
      else guessed++
    }
  }

  const words = guessed * WORD_POINTS.guessed + peeked * WORD_POINTS.peeked + hinted * WORD_POINTS.hinted
  const timeBonus = game.status === 'won' ? timeBonusFor(words, elapsedSeconds(game)) : 0
  return { guessed, peeked, hinted, words, timeBonus, total: words + timeBonus }
}

/** Extra por terminar en `seconds` con `words` puntos de palabras (redondeado) */
export function timeBonusFor(words: number, seconds: number): number {
  const left = Math.max(0, TIME_LIMIT - seconds)
  return Math.round((Math.max(0, words) * left) / TIME_LIMIT)
}
