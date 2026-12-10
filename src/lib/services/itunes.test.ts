import { describe, expect, it } from 'vitest'
import { addSamples, type ItunesArtist } from './itunes'

const artist = (id: number): ItunesArtist => ({ id, name: 'Quevedo', genre: '', cover: '', songs: [] })
const artistRow = (artistId: number) => ({ wrapperType: 'artist', artistId })
const track = (trackName: string, artistId: number, artworkUrl100 = `${trackName}.jpg`) => ({
  wrapperType: 'track',
  trackName,
  artistId,
  artworkUrl100,
})

describe('addSamples', () => {
  it('da a cada artista las canciones que vienen tras su fila, y la primera portada', () => {
    const data = {
      results: [
        artistRow(1),
        // En las colaboraciones el artistId es el de la pareja, no el buscado
        track('Bzrp Music Sessions 52', 99),
        track('Columbia', 1),
        artistRow(2),
        track('Eterno', 2),
      ],
    }
    const [a, b] = addSamples([artist(1), artist(2)], data)
    expect(a).toMatchObject({ cover: 'Bzrp Music Sessions 52.jpg', songs: ['Bzrp Music Sessions 52', 'Columbia'] })
    expect(b).toMatchObject({ cover: 'Eterno.jpg', songs: ['Eterno'] })
  })

  it('respeta el orden de la búsqueda y deja vacíos los que no traen canciones', () => {
    const data = { results: [artistRow(2), track('Eterno', 2), artistRow(1)] }
    const result = addSamples([artist(1), artist(2)], data)
    expect(result.map((a) => a.id)).toEqual([1, 2])
    expect(result[0]).toMatchObject({ cover: '', songs: [] })
  })

  it('si el lookup falla, devuelve los artistas tal cual', () => {
    expect(addSamples([artist(1)], null)).toEqual([artist(1)])
  })
})
