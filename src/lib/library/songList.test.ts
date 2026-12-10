import { describe, expect, it } from 'vitest'
import { addToList, filterList, parseList, sameSong } from './songList'

const song = (title: string, artist = 'Artista') => ({ title, artist, lyrics: 'la la' })

describe('sameSong', () => {
  it('ignora tildes y mayúsculas', () => {
    expect(sameSong(song('Corazón', 'ÉL'), song('corazon', 'el'))).toBe(true)
    expect(sameSong(song('Una'), song('Otra'))).toBe(false)
  })
})

describe('addToList', () => {
  it('conserva el fragmento de audio si lo hay', () => {
    const [withPreview] = addToList([], { ...song('Una'), preview: 'https://x/a.m4a' }, 3)
    expect(withPreview.preview).toBe('https://x/a.m4a')
    expect('preview' in addToList([], song('Dos'), 3)[0]).toBe(false)
  })

  it('añade al principio', () => {
    const list = addToList(addToList([], song('Una'), 3), song('Dos'), 3)
    expect(list.map((s) => s.title)).toEqual(['Dos', 'Una'])
  })

  it('si ya estaba, la sube sin duplicarla', () => {
    let list = addToList([], song('Una'), 3)
    list = addToList(list, song('Dos'), 3)
    list = addToList(list, song('una'), 3)
    expect(list.map((s) => s.title)).toEqual(['una', 'Dos'])
  })

  it('recorta al máximo', () => {
    let list = addToList([], song('1'), 2)
    list = addToList(list, song('2'), 2)
    list = addToList(list, song('3'), 2)
    expect(list.map((s) => s.title)).toEqual(['3', '2'])
  })
})

describe('filterList', () => {
  it('filtra por título o artista', () => {
    const list = addToList(addToList([], song('Corazón', 'Ana'), 5), song('Mar', 'Luis'), 5)
    expect(filterList(list, 'corazon').map((s) => s.title)).toEqual(['Corazón'])
    expect(filterList(list, 'luis').map((s) => s.title)).toEqual(['Mar'])
    expect(filterList(list, '')).toHaveLength(2)
  })
})

describe('parseList', () => {
  it('lee JSON válido y descarta lo raro', () => {
    const ok = { id: '1', title: 'T', artist: 'A', lyrics: 'L', addedAt: 1 }
    expect(parseList(JSON.stringify([ok, { id: 2 }, null]))).toEqual([ok])
  })

  it('devuelve vacío si no hay nada o está roto', () => {
    expect(parseList(null)).toEqual([])
    expect(parseList('{roto')).toEqual([])
    expect(parseList('{"a":1}')).toEqual([])
  })
})
