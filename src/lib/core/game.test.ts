import { describe, expect, it } from 'vitest'
import {
  continueAfterTimeUp,
  createGame,
  elapsedSeconds,
  giveUp,
  guess,
  hintNext,
  hintWord,
  removeLine,
  replaceLyrics,
  setTimer,
  setVocalMode,
  stats,
  couldBeLonger,
  tick,
  togglePause,
  type Song,
} from './game'

const song = (lyrics: string): Song => ({ title: 'Test', artist: 'Tester', lyrics })

/** Texto de las palabras destapadas, en orden */
const revealedTexts = (g: ReturnType<typeof createGame>) => g.words.filter((w) => w.revealed).map((w) => w.text)

describe('couldBeLonger', () => {
  it('detecta palabras ocultas que empiezan igual', () => {
    const g = createGame(song('de dejar mundo'))
    expect(couldBeLonger(g, 'de')).toBe(true)
    expect(couldBeLonger(g, 'DÉ')).toBe(true)
    expect(couldBeLonger(g, 'dejar')).toBe(false)
    expect(couldBeLonger(g, 'mundo')).toBe(false)
  })

  it('ignora las que ya están destapadas', () => {
    const g = createGame(song('de dejar'))
    guess(g, 'dejar')
    expect(couldBeLonger(g, 'de')).toBe(false)
  })
})

describe('guess', () => {
  it('destapa todas las apariciones de la palabra', () => {
    const g = createGame(song('te quiero\nte quiero mucho'))
    const matched = guess(g, 'quiero')
    expect(matched).toHaveLength(2)
    expect(revealedTexts(g)).toEqual(['quiero', 'quiero'])
    expect(stats(g)).toMatchObject({ guessed: 2, total: 5, percent: 40 })
  })

  it('ignora tildes y mayúsculas al escribir', () => {
    const g = createGame(song('Corazón'))
    expect(guess(g, 'CORAZON')).toHaveLength(1)
  })

  it('no hace nada si no coincide', () => {
    const g = createGame(song('hola'))
    expect(guess(g, 'adios')).toEqual([])
  })

  it('arranca el reloj al escribir', () => {
    const g = createGame(song('hola mundo'))
    expect(g.status).toBe('ready')
    guess(g, 'h')
    expect(g.status).toBe('playing')
  })

  it('gana al destapar todo', () => {
    const g = createGame(song('hola mundo'))
    guess(g, 'hola')
    guess(g, 'mundo')
    expect(g.status).toBe('won')
    expect(guess(g, 'hola')).toEqual([]) // ya no se puede jugar
  })

  it('no acepta palabras en pausa', () => {
    const g = createGame(song('hola mundo'))
    guess(g, 'hola')
    togglePause(g)
    expect(guess(g, 'mundo')).toEqual([])
    togglePause(g)
    expect(guess(g, 'mundo')).toHaveLength(1)
  })
})

describe('expresiones vocales', () => {
  it('en modo flexible, "yeah" vale para "yeahhh" y "yea"', () => {
    const g = createGame(song('yeahhh yea oh'))
    expect(guess(g, 'yeah').map((w) => w.text)).toEqual(['yeahhh', 'yea'])
  })

  it('en modo omitir se destapan solas', () => {
    const g = createGame(song('oh oh te quiero'), { vocalMode: 'omit' })
    expect(revealedTexts(g)).toEqual(['oh', 'oh'])
    expect(g.words[0].revealed).toBe('omitted')
  })

  it('las omitidas no cuentan en el marcador', () => {
    const g = createGame(song('oh oh te quiero'), { vocalMode: 'omit' })
    expect(stats(g)).toMatchObject({ total: 2, guessed: 0, percent: 0 })
    guess(g, 'te')
    expect(stats(g)).toMatchObject({ total: 2, guessed: 1, percent: 50 })
  })

  it('cambiar a flexible vuelve a ocultar las omitidas', () => {
    const g = createGame(song('oh te quiero'), { vocalMode: 'omit' })
    setVocalMode(g, 'flexible')
    expect(revealedTexts(g)).toEqual([])
  })

  it('si solo faltan expresiones vocales, omitirlas da la victoria', () => {
    const g = createGame(song('oh hola'))
    guess(g, 'hola')
    setVocalMode(g, 'omit')
    expect(g.status).toBe('won')
  })
})

describe('pistas', () => {
  it('hintNext destapa la primera oculta y sus repeticiones', () => {
    const g = createGame(song('hola hola mundo'))
    expect(hintNext(g)).toHaveLength(2)
    expect(g.words[0].revealed).toBe('hint')
  })

  it('hintWord: primero la inicial, luego la palabra', () => {
    const g = createGame(song('hola mundo'))
    expect(hintWord(g, 1)).toBe('peeked')
    expect(g.words[1].peeked).toBe(true)
    expect(g.words[1].revealed).toBeNull()
    expect(hintWord(g, 1)).toBe('revealed')
    expect(g.words[1].revealed).toBe('hint')
  })
})

describe('rendirse', () => {
  it('destapa lo que falta como no acertado', () => {
    const g = createGame(song('hola mundo'))
    guess(g, 'hola')
    giveUp(g)
    expect(g.status).toBe('gaveup')
    expect(g.words[1].revealed).toBe('giveup')
    expect(stats(g)).toMatchObject({ guessed: 1, missed: 1 })
  })
})

describe('reloj', () => {
  it('el cronómetro solo cuenta mientras se juega', () => {
    const g = createGame(song('hola mundo'))
    tick(g)
    expect(g.timer.seconds).toBe(0) // aún en 'ready'
    guess(g, 'hola')
    tick(g)
    tick(g)
    togglePause(g)
    tick(g)
    expect(g.timer.seconds).toBe(2)
  })

  it('la cuenta atrás acaba la partida', () => {
    const g = createGame(song('hola mundo'), { timerMode: 'countdown', countdownDuration: 2 })
    guess(g, 'hola')
    tick(g)
    expect(g.status).toBe('playing')
    tick(g)
    expect(g.status).toBe('timeup')
    expect(g.words[1].revealed).toBe('giveup')
  })

  it('se puede seguir tras acabarse el tiempo', () => {
    const g = createGame(song('hola mundo'), { timerMode: 'countdown', countdownDuration: 1 })
    guess(g, 'hola')
    tick(g)
    continueAfterTimeUp(g)
    expect(g.status).toBe('playing')
    expect(g.timer.mode).toBe('stopwatch')
    expect(elapsedSeconds(g)).toBe(1)
    expect(g.words[1].revealed).toBeNull()
    expect(guess(g, 'mundo')).toHaveLength(1)
    expect(g.status).toBe('won')
  })

  it('setTimer reinicia el reloj y espera a la siguiente palabra', () => {
    const g = createGame(song('hola mundo'))
    guess(g, 'hola')
    tick(g)
    setTimer(g, 'countdown', 60)
    expect(g.status).toBe('ready')
    expect(g.timer.seconds).toBe(60)
  })
})

describe('editar la letra', () => {
  it('replaceLyrics conserva lo acertado', () => {
    const g = createGame(song('hola mundo'))
    guess(g, 'hola')
    replaceLyrics(g, 'hola mundo\nhola de nuevo')
    expect(revealedTexts(g)).toEqual(['hola', 'hola'])
  })

  it('removeLine quita una línea y conserva el progreso', () => {
    const g = createGame(song('hola mundo\nesta sobra'))
    guess(g, 'hola')
    removeLine(g, 1)
    expect(g.words.map((w) => w.text)).toEqual(['hola', 'mundo'])
    expect(g.words[0].revealed).toBe('guess')
  })
})
