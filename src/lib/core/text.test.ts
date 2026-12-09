import { describe, expect, it } from 'vitest'
import { cleanLyrics, parseLyrics, tokenizeLine } from './lyrics'
import { collapseRepeats, normalizeWord } from './normalize'
import { detectVocalFamily } from './vocals'

describe('normalizeWord', () => {
  it('quita tildes, mayúsculas y puntuación', () => {
    expect(normalizeWord('¡Corazón!')).toBe('corazon')
    expect(normalizeWord('PINGÜINO')).toBe('pinguino')
  })

  it('trata la ñ como n', () => {
    expect(normalizeWord('Niño')).toBe('nino')
  })

  it('arregla homoglifos cirílicos de Genius', () => {
    expect(normalizeWord('sеptiembre')).toBe('septiembre') // 'е' cirílica
  })

  it('quita apóstrofes', () => {
    expect(normalizeWord("don't")).toBe('dont')
  })
})

describe('collapseRepeats', () => {
  it('junta letras repetidas', () => {
    expect(collapseRepeats('yeahhh')).toBe('yeah')
    expect(collapseRepeats('ooooh')).toBe('oh')
  })
})

describe('detectVocalFamily', () => {
  it('reconoce expresiones vocales', () => {
    expect(detectVocalFamily('yeahhh')).toBe('yeah')
    expect(detectVocalFamily('Ohhh')).toBe('oh')
    expect(detectVocalFamily('nanana')).toBe('na')
    expect(detectVocalFamily('mmm')).toBe('mmm')
  })

  it('no confunde palabras reales', () => {
    expect(detectVocalFamily('la')).toBeNull()
    expect(detectVocalFamily('hay')).toBeNull()
    expect(detectVocalFamily('amor')).toBeNull()
  })
})

describe('tokenizeLine', () => {
  it('separa por espacios y puntuación', () => {
    expect(tokenizeLine('Hola, ¿qué tal?')).toEqual(['Hola', 'qué', 'tal'])
  })

  it('mantiene apóstrofes internos, también los tipográficos', () => {
    expect(tokenizeLine('I don’t know')).toEqual(['I', "don't", 'know'])
  })

  it('no parte palabras con homoglifos', () => {
    expect(tokenizeLine('sеptiembre')).toEqual(['septiembre'])
  })
})

describe('cleanLyrics', () => {
  it('quita etiquetas de Genius y (x2)', () => {
    const { text, removed } = cleanLyrics('[Estribillo]\nHola mundo (x2)\n\n\n\n[Verso 1]\nAdiós')
    expect(text).toBe('Hola mundo\n\nAdiós')
    expect(removed).toBe(3)
  })

  it('quita cabeceras y pies de Genius', () => {
    const { text } = cleanLyrics('12 Contributors\nHola\nYou might also like\nAdiós42 Embed')
    expect(text).toBe('Hola\nAdiós')
  })
})

describe('parseLyrics', () => {
  it('crea líneas, saltos y palabras ocultas', () => {
    const { lines, words } = parseLyrics('Hola mundo\n\nAdiós')
    expect(words.map((w) => w.text)).toEqual(['Hola', 'mundo', 'Adiós'])
    expect(words.every((w) => w.revealed === null)).toBe(true)
    expect(lines).toEqual([
      { kind: 'verse', sourceIndex: 0, wordIds: [0, 1] },
      { kind: 'break' },
      { kind: 'verse', sourceIndex: 2, wordIds: [2] },
    ])
  })
})
