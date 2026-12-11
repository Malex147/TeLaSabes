import { describe, expect, it } from 'vitest'
import { createGame, giveUp, guess, hintNext, hintWord, tick, type Song } from './game'
import { gamePoints, timeBonusFor } from './points'

const song = (lyrics: string): Song => ({ title: 'T', artist: 'A', lyrics })
const idOf = (game: ReturnType<typeof createGame>, text: string) => game.words.find((w) => w.text === text)!.id

describe('gamePoints', () => {
  it('+10 por palabra adivinada, una vez aunque se repita', () => {
    const game = createGame(song('amor amor amor\nfuego'))
    guess(game, 'amor')
    expect(gamePoints(game)).toMatchObject({ guessed: 1, words: 10, timeBonus: 0 })
  })

  it('+5 si se adivina tras ver la inicial', () => {
    const game = createGame(song('amor fuego agua'))
    hintWord(game, idOf(game, 'fuego')) // ver la inicial
    guess(game, 'fuego')
    guess(game, 'amor')
    expect(gamePoints(game)).toMatchObject({ guessed: 1, peeked: 1, words: 15 })
  })

  it('−10 por palabra destapada con pista (el botón o la segunda pulsación)', () => {
    const game = createGame(song('amor fuego agua'))
    hintNext(game) // destapa "amor"
    const id = idOf(game, 'fuego')
    hintWord(game, id)
    hintWord(game, id) // destapa "fuego"
    expect(gamePoints(game)).toMatchObject({ hinted: 2, words: -20 })
  })

  it('si una aparición se destapó con pista, la palabra cuenta como pista', () => {
    const game = createGame(song('amor fuego\namor agua'))
    const id = idOf(game, 'amor')
    hintWord(game, id)
    hintWord(game, id) // destapa solo esa aparición
    guess(game, 'amor') // la otra se adivina
    expect(gamePoints(game)).toMatchObject({ guessed: 0, hinted: 1, words: -10 })
  })

  it('al completarla, el tiempo multiplica los puntos de las palabras', () => {
    const game = createGame(song('amor fuego'))
    guess(game, 'amor') // arranca el reloj
    for (let i = 0; i < 300; i++) tick(game) // 5 min: ×1,5
    guess(game, 'fuego')
    expect(gamePoints(game)).toMatchObject({ words: 20, timeBonus: 10, total: 30 })
  })

  it('si las pistas dejan los puntos en 0 o menos, el tiempo no da nada', () => {
    const game = createGame(song('amor fuego'))
    hintNext(game)
    hintNext(game) // completada al instante, pero todo con pista
    expect(gamePoints(game)).toMatchObject({ words: -20, timeBonus: 0, total: -20 })
  })

  it('pasados los 10 min no hay extra', () => {
    const game = createGame(song('amor fuego'))
    guess(game, 'amor')
    for (let i = 0; i < 700; i++) tick(game)
    guess(game, 'fuego')
    expect(gamePoints(game).timeBonus).toBe(0)
  })

  it('al rendirse no hay extra y lo no acertado no puntúa', () => {
    const game = createGame(song('amor fuego agua'))
    guess(game, 'amor')
    giveUp(game)
    expect(gamePoints(game)).toMatchObject({ guessed: 1, words: 10, timeBonus: 0, total: 10 })
  })

  it('las expresiones vocales omitidas no cuentan', () => {
    const game = createGame(song('yeah amor'), { vocalMode: 'omit' })
    guess(game, 'amor')
    expect(gamePoints(game)).toMatchObject({ guessed: 1, words: 10 })
  })
})

describe('timeBonusFor', () => {
  it('×2 al instante, ×1,5 en 5 min y nada desde los 10 min', () => {
    expect(timeBonusFor(700, 0)).toBe(700)
    expect(timeBonusFor(700, 300)).toBe(350)
    expect(timeBonusFor(700, 240)).toBe(420)
    expect(timeBonusFor(700, 600)).toBe(0)
    expect(timeBonusFor(700, 900)).toBe(0)
  })

  it('redondea y no da extra sobre puntos negativos', () => {
    expect(timeBonusFor(35, 3)).toBe(35)
    expect(timeBonusFor(-60, 5)).toBe(0)
  })
})
