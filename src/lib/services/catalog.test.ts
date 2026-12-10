import { describe, expect, it } from 'vitest'
import { cleanTitle, mergeResults, tidyTitle } from './catalog'

const itunes = (title: string, artist: string, album = '') => ({
  title,
  artist,
  album,
  cover: `${title}.jpg`,
  preview: '',
})
const lrclib = (title: string, artist: string, lyrics = 'x'.repeat(50)) => ({ title, artist, album: '', lyrics })

describe('mergeResults', () => {
  it('añade la letra de LRCLIB a la canción de iTunes', () => {
    const [r] = mergeResults([itunes('Corazón', 'Artista')], [lrclib('corazon', 'ARTISTA', 'letra...')])
    expect(r).toMatchObject({ title: 'Corazón', cover: 'Corazón.jpg', lyrics: 'letra...' })
  })

  it('acepta títulos parecidos (versiones, remasters)', () => {
    const [r] = mergeResults([itunes('Canción (Remastered)', 'Artista')], [lrclib('Canción', 'Artista', 'letra')])
    expect(r.lyrics).toBe('letra')
  })

  it('deja sin letra lo que LRCLIB no tiene', () => {
    const [r] = mergeResults([itunes('Otra', 'Artista')], [lrclib('Distinta', 'Nadie')])
    expect(r.lyrics).toBeNull()
  })

  it('añade al final lo que solo está en LRCLIB, sin duplicar', () => {
    const results = mergeResults([itunes('Una', 'A')], [lrclib('Una', 'A'), lrclib('Dos', 'B')])
    expect(results.map((r) => r.title)).toEqual(['Una', 'Dos'])
    expect(results[1].cover).toBe('')
  })

  it('quita recopilatorios', () => {
    const results = mergeResults([itunes('Hit', 'Spotify'), itunes('Hit', 'X', 'New Music Friday')], [])
    expect(results).toEqual([])
  })
})

describe('tidyTitle', () => {
  it('quita el artista del principio y las etiquetas de vídeo', () => {
    expect(tidyTitle('Gustavo Cerati - Bocanada (Official Audio)', 'Gustavo Cerati')).toBe('Bocanada')
    expect(tidyTitle('Canción [Video Oficial]', 'X')).toBe('Canción')
    expect(tidyTitle('Canción (Letra)', 'X')).toBe('Canción')
    expect(tidyTitle('Desormais - Charles Aznavour', 'Charles Aznavour')).toBe('Desormais')
  })

  it('no toca títulos normales ni versiones', () => {
    expect(tidyTitle('Canción (Remix)', 'X')).toBe('Canción (Remix)')
    expect(tidyTitle('Otro - Tema', 'X')).toBe('Otro - Tema')
  })
})

describe('cleanTitle', () => {
  it('quita paréntesis y sufijos', () => {
    expect(cleanTitle('Canción (Remastered 2011)')).toBe('Canción')
    expect(cleanTitle('Canción [Live] - Acoustic Version')).toBe('Canción')
  })
})
