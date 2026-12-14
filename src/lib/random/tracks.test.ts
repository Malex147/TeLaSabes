import { describe, expect, it } from 'vitest'
import { findTrack, isUnwantedVersion, matchSongs, uniqueSongs } from './tracks'

const track = (title: string, album = 'Disco') => ({ title, artist: 'Extremoduro', album, cover: '', preview: '' })
const titles = (list: { title: string }[]) => list.map((t) => t.title)

describe('uniqueSongs', () => {
  it('deja una versión de cada canción, la original si está', () => {
    const list = [track('Arrebato (Versión 2004)'), track('Arrebato'), track('Ama, Ama, Ama y Ensancha el Alma')]
    expect(titles(uniqueSongs(list))).toEqual(['Arrebato', 'Ama, Ama, Ama y Ensancha el Alma'])
  })

  it('si solo hay versiones con añadidos, se queda con la primera', () => {
    expect(titles(uniqueSongs([track('Golfa (Remastered)'), track('Golfa (2011)')]))).toEqual(['Golfa (Remastered)'])
  })

  it('quita directos, remixes y recopilatorios', () => {
    const list = [
      track('So Payaso (En Directo)'),
      track('Salir - Live'),
      track('Jesucristo García (Remix)'),
      track('Puta', 'Lo mejor de 2020 - Spotify Singles'),
      track('Standby'),
    ]
    expect(titles(uniqueSongs(list))).toEqual(['Standby'])
  })
})

describe('isUnwantedVersion', () => {
  it('solo mira los añadidos, no el título', () => {
    expect(isUnwantedVersion('Live Forever')).toBe(false)
    expect(isUnwantedVersion('Mix Tape')).toBe(false)
    expect(isUnwantedVersion('Live Forever (Live at Knebworth)')).toBe(true)
  })
})

describe('matchSongs', () => {
  const songs = [
    track('So Payaso'),
    track('Ama, Ama, Ama y Ensancha el Alma'),
    track('Salir'),
    track('La Vereda de la Puerta de Atrás (Remastered)'),
  ]
  const match = (query: string) => titles(matchSongs(songs, query))

  it('busca por el principio de cada palabra, sin tildes ni mayúsculas', () => {
    expect(match('payas')).toEqual(['So Payaso'])
    expect(match('ATRAS')).toEqual(['La Vereda de la Puerta de Atrás (Remastered)'])
  })

  it('vale con trozos de varias palabras, en cualquier orden', () => {
    expect(match('ensan ama')).toEqual(['Ama, Ama, Ama y Ensancha el Alma'])
  })

  it('pone primero las que empiezan por lo escrito', () => {
    expect(titles(matchSongs([track('Dulce Salir'), track('Salir')], 'sal'))).toEqual(['Salir', 'Dulce Salir'])
  })

  it('no busca dentro de los añadidos entre paréntesis', () => {
    expect(match('remas')).toEqual([])
  })

  it('sin texto o sin coincidencias, nada', () => {
    expect(match('  ')).toEqual([])
    expect(match('extremo')).toEqual([])
  })
})

describe('findTrack', () => {
  const t = (title: string, artist: string) => ({ title, artist, album: 'Disco', cover: '', preview: '' })

  it('encuentra la canción aunque cambien tildes, mayúsculas o añadidos', () => {
    const tracks = [
      t('Salir (En Directo)', 'Extremoduro'),
      t('Otra', 'Extremoduro'),
      t('SALIR - Remastered', 'Extremoduro'),
    ]
    expect(findTrack(tracks, { title: 'Salir', artist: 'extremoduro' })?.title).toBe('SALIR - Remastered')
  })

  it('el artista puede venir con colaboraciones', () => {
    expect(findTrack([t('Columbia', 'Quevedo & Otro')], { title: 'Columbia', artist: 'Quevedo' })).toBeDefined()
  })

  it('si solo hay un directo, vale el directo', () => {
    expect(findTrack([t('Salir (En Directo)', 'Extremoduro')], { title: 'Salir', artist: 'Extremoduro' })).toBeDefined()
  })

  it('no confunde canciones de otro artista o con otro título', () => {
    const tracks = [t('Salir', 'Otro Grupo'), t('Salir de Aquí', 'Extremoduro')]
    expect(findTrack(tracks, { title: 'Salir', artist: 'Extremoduro' })).toBeUndefined()
  })
})
