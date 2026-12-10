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

Mi canción suena en la radio cada día
y la cantamos todos juntos

Segunda estrofa que no dice nada
pero tiene bastantes palabras

Mi canción suena en la radio cada día
y la cantamos todos juntos

Oh oh oh`

describe('splitStanzas', () => {
  it('separa por líneas en blanco y limpia etiquetas', () => {
    const stanzas = splitStanzas('[Verso 1]\nuno\ndos\n\n\n[Estribillo]\ntres')
    expect(stanzas).toEqual([['uno', 'dos'], ['tres']])
  })

  it('trocea las letras sin líneas en blanco', () => {
    const lines = Array.from({ length: 10 }, (_, i) => `verso ${i}`)
    expect(splitStanzas(lines.join('\n')).map((s) => s.length)).toEqual([4, 4, 2])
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
