/**
 * Resumen de los récords para la pantalla de Récords: junta los de
 * "completar la letra" (uno por canción) y los de "adivina la canción"
 * (uno por categoría) y calcula los totales.
 */
import type { CategoryRecord, Records } from '../guess/score'
import type { SongRecord, SongRecords } from '../library/songRecords'

export interface CategoryRow extends CategoryRecord {
  /** Porcentaje de aciertos (0-100, redondeado) */
  percent: number
}

export interface Summary {
  /** Canciones con récord, de más a menos puntos */
  songs: SongRecord[]
  /** Categorías de Adivinar, de más a menos puntos */
  categories: CategoryRow[]
  totals: {
    /** Suma de los récords de todas las canciones */
    songPoints: number
    bestSong: SongRecord | null
    guessed: number
    played: number
    guessPoints: number
    /** La mejor racha de cualquier categoría, y de cuál es */
    bestStreak: { streak: number; label: string } | null
  }
}

const percent = (won: number, played: number) => (played > 0 ? Math.round((won / played) * 100) : 0)

export function summarize(songRecords: SongRecords, guessRecords: Records): Summary {
  // A igualdad de puntos, por título, para que el orden no cambie entre visitas
  const songs = Object.values(songRecords).sort((a, b) => b.best - a.best || a.title.localeCompare(b.title, 'es'))
  const categories = Object.values(guessRecords)
    .filter((c) => c.played > 0)
    .map((c) => ({ ...c, percent: percent(c.won, c.played) }))
    .sort((a, b) => b.points - a.points || a.label.localeCompare(b.label, 'es'))

  const top = categories.reduce<CategoryRow | null>(
    (best, c) => (c.bestStreak > (best?.bestStreak ?? 0) ? c : best),
    null,
  )

  return {
    songs,
    categories,
    totals: {
      songPoints: songs.reduce((sum, s) => sum + s.best, 0),
      bestSong: songs[0] ?? null,
      guessed: categories.reduce((sum, c) => sum + c.won, 0),
      played: categories.reduce((sum, c) => sum + c.played, 0),
      guessPoints: categories.reduce((sum, c) => sum + c.points, 0),
      bestStreak: top ? { streak: top.bestStreak, label: top.label } : null,
    },
  }
}
