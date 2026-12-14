import { describe, expect, it } from 'vitest'
import { parsePlaylist, parsePlaylists, playlistToText, splitCsvLine } from './playlist'

describe('parsePlaylist: una canción por línea', () => {
  it('entiende "Artista - Canción" con distintos guiones y numeración', () => {
    const { songs, skipped } = parsePlaylist(
      'Extremoduro - Salir\n2. Estopa – La Raja de Tu Falda\n3) Quevedo — Columbia\n',
    )
    expect(songs).toEqual([
      { artist: 'Extremoduro', title: 'Salir' },
      { artist: 'Estopa', title: 'La Raja de Tu Falda' },
      { artist: 'Quevedo', title: 'Columbia' },
    ])
    expect(skipped).toEqual([])
  })

  it('parte por el primer guion: lo demás es del título', () => {
    expect(parsePlaylist('Queen - Bohemian Rhapsody - Remastered 2011').songs).toEqual([
      { artist: 'Queen', title: 'Bohemian Rhapsody - Remastered 2011' },
    ])
  })

  it('apunta las líneas que no entiende y quita repetidas', () => {
    const { songs, skipped } = parsePlaylist(
      'Mi playlist\nhttps://open.spotify.com/track/abc\nEstopa - Como Camarón\nestopa - Como Camarón (Remastered)',
    )
    expect(songs).toEqual([{ artist: 'Estopa', title: 'Como Camarón' }])
    expect(skipped).toEqual(['Mi playlist', 'https://open.spotify.com/track/abc'])
  })

  it('un nombre con guion sin espacios no se parte', () => {
    expect(parsePlaylist('Jay-Z - 99 Problems').songs).toEqual([{ artist: 'Jay-Z', title: '99 Problems' }])
  })
})

describe('parsePlaylist: CSV de Exportify', () => {
  it('coge título y primer artista, con comas entre comillas', () => {
    const csv = [
      '"Track URI","Track Name","Album Name","Artist Name(s)","Release Date"',
      '"spotify:track:1","Columbia","Columbia","Quevedo","2023-07-07"',
      '"spotify:track:2","Quevedo: Bzrp Music Sessions, Vol. 52","Single","Bizarrap,Quevedo","2022-07-06"',
    ].join('\n')
    expect(parsePlaylist(csv)).toEqual({
      songs: [
        { title: 'Columbia', artist: 'Quevedo' },
        { title: 'Quevedo: Bzrp Music Sessions, Vol. 52', artist: 'Bizarrap' },
      ],
      skipped: [],
    })
  })
})

describe('parsePlaylist: otras tablas', () => {
  it('copiada de una hoja de cálculo, con columnas en español y en otro orden', () => {
    const text = 'Artista\tCanción\tDisco\nEstopa\tLa Raja de Tu Falda\tEstopa\nfila rota'
    expect(parsePlaylist(text)).toEqual({
      songs: [{ artist: 'Estopa', title: 'La Raja de Tu Falda' }],
      skipped: ['fila rota'],
    })
  })

  it('CSV con "Title" y "Artist"', () => {
    expect(parsePlaylist('Title,Artist\nSalir,Extremoduro').songs).toEqual([{ title: 'Salir', artist: 'Extremoduro' }])
  })

  it('sin cabecera reconocible, se lee como líneas "Artista - Canción"', () => {
    expect(parsePlaylist('Queen - Bohemian Rhapsody').songs).toHaveLength(1)
  })
})

describe('splitCsvLine', () => {
  it('respeta comillas y comillas escapadas', () => {
    expect(splitCsvLine('a,"b, c","d ""e"""')).toEqual(['a', 'b, c', 'd "e"'])
  })
})

describe('playlistToText', () => {
  it('se puede volver a leer igual', () => {
    const songs = [{ artist: 'Queen', title: 'Bohemian Rhapsody' }]
    expect(parsePlaylist(playlistToText(songs)).songs).toEqual(songs)
  })
})

describe('parsePlaylists', () => {
  it('descarta lo que no tiene forma de lista', () => {
    const good = { id: 'a', name: 'Rock', songs: [{ title: 'Salir', artist: 'Extremoduro' }], createdAt: 1 }
    const raw = JSON.stringify([good, null, { id: 'b', name: 'X', songs: [{ title: 1 }] }, { name: 'sin id' }])
    expect(parsePlaylists(raw)).toEqual([good])
    expect(parsePlaylists('roto')).toEqual([])
    expect(parsePlaylists(null)).toEqual([])
  })
})
