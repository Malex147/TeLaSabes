import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS, parseSettings } from './settingsData'

describe('parseSettings', () => {
  it('sin nada guardado, usa los de por defecto', () => {
    expect(parseSettings(null)).toEqual(DEFAULT_SETTINGS)
    expect(parseSettings('{roto')).toEqual(DEFAULT_SETTINGS)
    expect(parseSettings('[1,2]')).toEqual(DEFAULT_SETTINGS)
  })

  it('lee los valores válidos', () => {
    const s = {
      vocalMode: 'omit',
      timerMode: 'countdown',
      countdownDuration: 300,
      guessMode: 'audio',
      randomMode: 'artist',
      randomLang: 'es',
      randomGenre: 'rock',
      randomArtist: { id: 15036754, name: 'Extremoduro' },
      randomList: 'lista1',
    }
    expect(parseSettings(JSON.stringify(s))).toEqual(s)
  })

  it('sustituye solo los valores no válidos', () => {
    const s = parseSettings(
      JSON.stringify({ vocalMode: 'permissive', countdownDuration: 3, randomLang: 'ja', timerMode: 'countdown' }),
    )
    expect(s).toEqual({ ...DEFAULT_SETTINGS, timerMode: 'countdown' })
  })

  it('descarta un artista mal guardado', () => {
    expect(parseSettings(JSON.stringify({ randomArtist: { id: 'x', name: 'Y' } })).randomArtist).toBeNull()
    expect(parseSettings(JSON.stringify({ randomArtist: { id: 3 } })).randomArtist).toBeNull()
  })
})
