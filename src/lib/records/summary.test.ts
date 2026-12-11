import { describe, expect, it } from 'vitest'
import { emptyRecord } from '../guess/score'
import { summarize } from './summary'

const song = (title: string, best: number) => ({ title, artist: 'A', best })
const category = (label: string, won: number, played: number, points: number, bestStreak: number) => ({
  ...emptyRecord(label),
  won,
  played,
  points,
  bestStreak,
})

describe('summarize', () => {
  it('ordena canciones y categorías de más a menos puntos', () => {
    const s = summarize(
      { a: song('Baja', 100), b: song('Alta', 900), c: song('Media', 400) },
      { x: category('Rock', 2, 4, 150, 2), y: category('Pop', 5, 6, 420, 3) },
    )
    expect(s.songs.map((x) => x.title)).toEqual(['Alta', 'Media', 'Baja'])
    expect(s.categories.map((x) => x.label)).toEqual(['Pop', 'Rock'])
    expect(s.categories[1].percent).toBe(50)
  })

  it('a igualdad de puntos, por orden alfabético', () => {
    const s = summarize({ a: song('Zeta', 100), b: song('Árbol', 100) }, {})
    expect(s.songs.map((x) => x.title)).toEqual(['Árbol', 'Zeta'])
  })

  it('calcula los totales y la mejor racha', () => {
    const s = summarize(
      { a: song('Alta', 900), b: song('Baja', 100) },
      { x: category('Rock', 2, 4, 150, 2), y: category('Pop', 5, 6, 420, 3) },
    )
    expect(s.totals).toEqual({
      songPoints: 1000,
      bestSong: song('Alta', 900),
      guessed: 7,
      played: 10,
      guessPoints: 570,
      bestStreak: { streak: 3, label: 'Pop' },
    })
  })

  it('sin récords, todo vacío', () => {
    const s = summarize({}, { x: category('Sin jugar', 0, 0, 0, 0) })
    expect(s.songs).toEqual([])
    expect(s.categories).toEqual([]) // las categorías sin jugar no salen
    expect(s.totals).toMatchObject({ songPoints: 0, bestSong: null, played: 0, bestStreak: null })
  })

  it('una racha de 0 no es "mejor racha"', () => {
    expect(summarize({}, { x: category('Rock', 0, 3, 0, 0) }).totals.bestStreak).toBeNull()
  })
})
