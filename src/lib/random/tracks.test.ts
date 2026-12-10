import { describe, expect, it } from 'vitest'
import { isUnwantedVersion, uniqueSongs } from './tracks'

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
