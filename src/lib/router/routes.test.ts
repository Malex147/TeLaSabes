import { describe, expect, it } from 'vitest'
import { parseHash, toHash, type Route } from './routes'

describe('rutas', () => {
  it('cada pantalla va y vuelve de su dirección', () => {
    const routes: Route[] = [
      { view: 'home' },
      { view: 'play' },
      { view: 'guess' },
      { view: 'songs', tab: 'search' },
      { view: 'songs', tab: 'random' },
      { view: 'songs', tab: 'saved' },
      { view: 'songs', tab: 'paste' },
      { view: 'records' },
    ]
    for (const route of routes) expect(parseHash(toHash(route))).toEqual(route)
  })

  it('sin hash, o con uno desconocido, es el inicio', () => {
    expect(parseHash('')).toEqual({ view: 'home' })
    expect(parseHash('#')).toEqual({ view: 'home' })
    expect(parseHash('#/lo-que-sea')).toEqual({ view: 'home' })
  })

  it('en Canciones, sin pestaña o con una desconocida, abre Buscar', () => {
    expect(parseHash('#/canciones')).toEqual({ view: 'songs', tab: 'search' })
    expect(parseHash('#/canciones/otra')).toEqual({ view: 'songs', tab: 'search' })
  })

  it('admite la dirección sin la barra inicial', () => {
    expect(parseHash('#adivinar')).toEqual({ view: 'guess' })
  })
})
