import { describe, expect, it } from 'vitest'
import { pickSeeds, SEEDS } from './seeds'

describe('pickSeeds', () => {
  it('devuelve las pedidas, sin repetir', () => {
    const seeds = pickSeeds('any', 'any', 6)
    expect(seeds).toHaveLength(6)
    expect(new Set(seeds).size).toBe(6)
  })

  it('respeta idioma y estilo', () => {
    const seeds = pickSeeds('pt', 'rock', 50)
    expect(seeds.length).toBe(SEEDS.pt.rock.length)
    expect(seeds.every((s) => SEEDS.pt.rock.includes(s))).toBe(true)
  })

  it('con "cualquier estilo" mezcla todos los del idioma', () => {
    const all = Object.values(SEEDS.fr_it).flat()
    const seeds = pickSeeds('fr_it', 'any', 100)
    expect(seeds.every((s) => all.includes(s))).toBe(true)
    expect(seeds.length).toBe(new Set(all).size)
  })

  it('es reproducible con un generador fijo', () => {
    const fixed = () => 0.5
    expect(pickSeeds('es', 'pop', 3, fixed)).toEqual(pickSeeds('es', 'pop', 3, fixed))
  })
})
