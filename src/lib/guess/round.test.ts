import { describe, expect, it } from 'vitest'
import {
  answer,
  AUDIO_STEPS,
  clipSeconds,
  createAudioRound,
  createRound,
  giveUp,
  HIDDEN,
  isSameSong,
  maskTitle,
  misses,
  showMore,
  splitStanzas,
} from './round'

const song = (lyrics: string, title = 'Mi Canción', artist = 'Grupo') => ({ title, artist, lyrics })

const LYRICS = `Primera estrofa con varias palabras
y otra línea para que tenga sentido
y una tercera para completar

Mi canción suena en la radio cada día
y la cantamos todos juntos
hasta que sale el sol

Segunda estrofa que no dice nada
pero tiene bastantes palabras
como todas las demás

Mi canción suena en la radio cada día
y la cantamos todos juntos
hasta que sale el sol`

describe('splitStanzas', () => {
  const verses = (n: number, from = 0) => Array.from({ length: n }, (_, i) => `verso número ${from + i}`)
  const sizes = (lyrics: string) => splitStanzas(lyrics).map((s) => s.length)

  it('separa por líneas en blanco y limpia etiquetas', () => {
    const stanzas = splitStanzas('[Verso 1]\nuno\ndos\ntres\n\n\n[Estribillo]\ncuatro\ncinco\nseis')
    expect(stanzas).toEqual([
      ['uno', 'dos', 'tres'],
      ['cuatro', 'cinco', 'seis'],
    ])
  })

  it('parte los bloques largos en trozos iguales', () => {
    expect(sizes(verses(9).join('\n'))).toEqual([5, 4])
    expect(sizes(verses(10).join('\n'))).toEqual([4, 3, 3])
    expect(sizes(verses(6).join('\n'))).toEqual([6])
  })

  it('cualquier bloque largo queda en trozos de 3 a 5 versos', () => {
    for (let n = 7; n <= 60; n++) {
      for (const size of sizes(verses(n).join('\n'))) {
        expect(size).toBeGreaterThanOrEqual(3)
        expect(size).toBeLessThanOrEqual(5)
      }
    }
  })

  it('une los bloques de 1 o 2 versos al siguiente, y el último al anterior', () => {
    const lyrics = [verses(1, 0), verses(4, 10), verses(2, 20), verses(1, 30), verses(3, 40), verses(2, 50)]
      .map((b) => b.join('\n'))
      .join('\n\n')
    expect(sizes(lyrics)).toEqual([5, 3, 5])
  })

  it('quita el estribillo repetido aunque cambie alguna palabra', () => {
    const chorus = 'Mi canción suena en la radio cada día\ny la cantamos todos juntos\nhasta que sale el sol'
    const changed = chorus.replace('sale el sol', 'sale la luna')
    const lyrics = [verses(3).join('\n'), chorus, verses(3, 10).join('\n'), changed].join('\n\n')
    expect(splitStanzas(lyrics)).toHaveLength(3)
  })
})

describe('maskTitle', () => {
  it('tapa el título aunque cambien tildes, mayúsculas y puntuación', () => {
    expect(maskTitle('Ay, mi CANCION, mi canción', 'Mi Canción')).toBe(`Ay, ${HIDDEN}, ${HIDDEN}`)
  })

  it('no tapa palabras sueltas de un título largo', () => {
    expect(maskTitle('mi casa es tu canción', 'Mi Canción')).toBe('mi casa es tu canción')
  })

  it('ignora lo que va entre paréntesis en el título', () => {
    expect(maskTitle('arrebato total', 'Arrebato (Versión 2004)')).toBe(`${HIDDEN} total`)
  })
})

describe('createRound', () => {
  const round = createRound(song(LYRICS), () => 0)!

  it('no repite el estribillo ni usa estrofas sin contenido', () => {
    expect(round.stanzas).toHaveLength(3)
  })

  it('deja para el final las estrofas con el título, y lo tapa', () => {
    expect(round.stanzas[2][0]).toBe(`${HIDDEN} suena en la radio cada día`)
    expect(round.stanzas.slice(0, 2).flat().join(' ')).not.toContain(HIDDEN)
  })

  it('empieza enseñando una', () => {
    expect(round.shown).toBe(1)
    expect(round.status).toBe('playing')
  })

  it('devuelve null si la letra no da para pistas', () => {
    expect(createRound(song('oh oh\n\nla la'))).toBeNull()
  })

  it('las estrofas cortas se unen a la siguiente en vez de salir sueltas', () => {
    const lyrics = 'Una sola línea con bastantes palabras dentro\n\nuno dos tres\ncuatro cinco seis\nsiete ocho nueve'
    expect(createRound(song(lyrics))!.stanzas).toHaveLength(1)
  })
})

describe('createAudioRound', () => {
  it('necesita fragmento de audio', () => {
    expect(createAudioRound(song(LYRICS))).toBeNull()
  })

  it('cada pista desbloquea más segundos', () => {
    const r = createAudioRound({ ...song(''), preview: 'https://x/a.m4a' })!
    expect(r.mode).toBe('audio')
    expect(clipSeconds(r)).toBe(1)
    while (showMore(r));
    expect(r.shown).toBe(AUDIO_STEPS.length)
    expect(clipSeconds(r)).toBe(16)
  })
})

describe('isSameSong', () => {
  const s = song('', 'Arrebato', 'Extremoduro')

  it('elegida de la lista: título y artista', () => {
    expect(isSameSong({ title: 'Arrebato (Versión 2004)', artist: 'Extremoduro' }, s)).toBe(true)
    expect(isSameSong({ title: 'Arrebato', artist: 'Otro Grupo' }, s)).toBe(false)
    expect(isSameSong({ title: 'Arrebato', artist: 'Robe Iniesta y Extremoduro' }, s)).toBe(true)
  })

  it('escrita a mano: solo el título', () => {
    expect(isSameSong({ title: 'arrebató' }, s)).toBe(true)
    expect(isSameSong({ title: 'Golfa' }, s)).toBe(false)
  })
})

describe('una ronda', () => {
  it('pide estrofas hasta que se acaban', () => {
    const r = createRound(song(LYRICS))!
    expect(showMore(r)).toBe(true)
    expect(showMore(r)).toBe(true)
    expect(showMore(r)).toBe(false)
    expect(r.shown).toBe(3)
  })

  it('apunta los fallos y termina al acertar', () => {
    const r = createRound(song(LYRICS))!
    expect(answer(r, { title: 'Otra', artist: 'Grupo' })).toBe(false)
    expect(answer(r, { title: 'mi cancion' })).toBe(true)
    expect(r.status).toBe('won')
    expect(misses(r)).toBe(1)
    expect(answer(r, { title: 'Mi Canción' })).toBe(false) // ya terminada
    expect(showMore(r)).toBe(false)
  })

  it('rendirse termina la ronda', () => {
    const r = createRound(song(LYRICS))!
    giveUp(r)
    expect(r.status).toBe('lost')
  })
})
