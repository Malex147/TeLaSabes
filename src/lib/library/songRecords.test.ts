import { describe, expect, it } from 'vitest'
import { addScore, parseSongRecords, songRecordKey } from './songRecords'

const salir = { title: 'Salir', artist: 'Extremoduro' }

describe('addScore', () => {
  it('la primera vez siempre es récord', () => {
    const { records, previousBest, newBest } = addScore({}, salir, 120)
    expect(records[songRecordKey(salir)]).toEqual({ ...salir, best: 120 })
    expect(previousBest).toBeNull()
    expect(newBest).toBe(true)
  })

  it('solo se guarda si mejora, sin cambiar los récords recibidos', () => {
    const start = addScore({}, salir, 300).records
    const worse = addScore(start, salir, 200)
    expect(worse).toMatchObject({ previousBest: 300, newBest: false })
    expect(worse.records).toBe(start)
    const better = addScore(start, { title: 'SALÍR', artist: 'extremoduro' }, 450)
    expect(better).toMatchObject({ previousBest: 300, newBest: true })
    expect(start[songRecordKey(salir)].best).toBe(300)
  })

  it('admite puntuaciones negativas (muchas pistas)', () => {
    expect(addScore({}, salir, -40).records[songRecordKey(salir)].best).toBe(-40)
  })
})

describe('parseSongRecords', () => {
  it('descarta lo que no tiene forma de récord', () => {
    const json = JSON.stringify({ a: { ...salir, best: 10 }, b: { title: 'X', best: 'mucho' }, c: null })
    expect(parseSongRecords(json)).toEqual({ a: { ...salir, best: 10 } })
    expect(parseSongRecords('no es json')).toEqual({})
  })
})
