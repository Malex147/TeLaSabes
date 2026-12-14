import { describe, expect, it } from 'vitest'
import type { Song } from '../core'
import { answer, createAudioRound, giveUp, showMore } from './round'
import { addResult, categoryKey, emptyRecord, parseRecords, roundPoints } from './score'

const song: Song = { title: 'Salir', artist: 'Extremoduro', cover: '', lyrics: '', preview: 'x.m4a' }
const round = () => createAudioRound(song)!

describe('roundPoints', () => {
  it('100 si se acierta a la primera', () => {
    const r = round()
    answer(r, { title: 'Salir' })
    expect(roundPoints(r)).toBe(100)
  })

  it('resta 15 por pista de más y 10 por fallo', () => {
    const r = round()
    showMore(r)
    showMore(r)
    answer(r, { title: 'Golfa' })
    answer(r, { title: 'Salir' })
    expect(roundPoints(r)).toBe(100 - 2 * 15 - 10)
  })

  it('acertar da al menos 10', () => {
    const r = round()
    for (let i = 0; i < 5; i++) showMore(r)
    for (let i = 0; i < 5; i++) answer(r, { title: 'Otra' })
    answer(r, { title: 'Salir' })
    expect(roundPoints(r)).toBe(10)
  })

  it('0 si no se acierta', () => {
    const r = round()
    giveUp(r)
    expect(roundPoints(r)).toBe(0)
    expect(roundPoints(round())).toBe(0) // sin terminar
  })
})

describe('categoryKey', () => {
  it('distingue modo y origen de las canciones', () => {
    expect(categoryKey('lyrics', { artistId: 15 })).toBe('lyrics|artist:15')
    expect(categoryKey('audio', { lang: 'es', genre: 'rock' })).toBe('audio|style:es:rock')
    expect(categoryKey('audio', { listId: 'm1abc' })).toBe('audio|list:m1abc')
  })
})

describe('addResult', () => {
  it('suma la racha con cada acierto y apunta la mejor', () => {
    let records = {}
    let newBest = false
    for (const points of [100, 70])
      ({ records, newBest } = addResult(records, 'k', 'Extremoduro', { won: true, points }))
    expect(records).toEqual({
      k: { label: 'Extremoduro', streak: 2, bestStreak: 2, played: 2, won: 2, points: 170 },
    })
    expect(newBest).toBe(true)
  })

  it('un fallo rompe la racha pero conserva la mejor', () => {
    const start = { k: { ...emptyRecord('A'), streak: 3, bestStreak: 5, played: 6, won: 5, points: 400 } }
    const { records, newBest } = addResult(start, 'k', 'A', { won: false, points: 0 })
    expect(records.k).toMatchObject({ streak: 0, bestStreak: 5, played: 7, won: 5, points: 400 })
    expect(newBest).toBe(false)
  })

  it('igualar la mejor racha no es récord nuevo', () => {
    const start = { k: { ...emptyRecord('A'), streak: 1, bestStreak: 2 } }
    expect(addResult(start, 'k', 'A', { won: true, points: 100 }).newBest).toBe(false)
  })

  it('no cambia los récords que recibe', () => {
    const start = {}
    addResult(start, 'k', 'A', { won: true, points: 100 })
    expect(start).toEqual({})
  })
})

describe('parseRecords', () => {
  it('lee lo guardado y descarta lo que no tiene forma de récord', () => {
    const good = { label: 'A', streak: 1, bestStreak: 2, played: 3, won: 2, points: 150 }
    const json = JSON.stringify({ ok: good, roto: { label: 'B', streak: -1 }, nada: null })
    expect(parseRecords(json)).toEqual({ ok: good })
  })

  it('sin datos o con JSON roto, vacío', () => {
    expect(parseRecords(null)).toEqual({})
    expect(parseRecords('{roto')).toEqual({})
    expect(parseRecords('[1, 2]')).toEqual({})
  })
})
