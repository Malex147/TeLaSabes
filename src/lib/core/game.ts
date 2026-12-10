/**
 * El motor de la partida.
 *
 * Aquí no hay nada de interfaz: una partida es un objeto normal (`Game`) y
 * estas funciones lo modifican. La interfaz solo llama a las funciones y
 * pinta el objeto. Gracias a eso todo esto se puede probar con tests.
 *
 * El reloj tampoco vive aquí: la interfaz llama a `tick()` una vez por
 * segundo mientras la partida está en marcha.
 */
import { cleanLyrics, parseLyrics, type Line, type RevealType, type Word } from './lyrics'
import { collapseRepeats, normalizeWord } from './normalize'
import { detectVocalFamily } from './vocals'

export interface Song {
  title: string
  artist: string
  cover?: string
  lyrics: string
  /** Fragmento de audio de iTunes, si lo hay (para el futuro "adivina la canción") */
  preview?: string
}

/**
 * - flexible: "yeah" vale para "yeahhh", "oh" para "ohhh"...
 * - omit: las expresiones vocales se destapan solas
 */
export type VocalMode = 'flexible' | 'omit'

export type TimerMode = 'stopwatch' | 'countdown'

/**
 * - ready: canción cargada, el reloj arranca al escribir
 * - playing / paused
 * - won: todas las palabras destapadas
 * - gaveup: el jugador se ha rendido
 * - timeup: se acabó la cuenta atrás (se puede seguir en modo libre)
 */
export type GameStatus = 'ready' | 'playing' | 'paused' | 'won' | 'gaveup' | 'timeup'

export interface Game {
  song: Song
  lines: Line[]
  words: Word[]
  status: GameStatus
  vocalMode: VocalMode
  timer: {
    mode: TimerMode
    /** Duración de la cuenta atrás, en segundos */
    duration: number
    /** Segundos que marca el reloj (suben en cronómetro, bajan en cuenta atrás) */
    seconds: number
  }
}

export interface GameOptions {
  vocalMode?: VocalMode
  timerMode?: TimerMode
  countdownDuration?: number
}

// ─── Crear y recargar ────────────────────────────────────────────────────────

export function createGame(song: Song, options: GameOptions = {}): Game {
  const timerMode = options.timerMode ?? 'stopwatch'
  const duration = options.countdownDuration ?? 180
  const { text } = cleanLyrics(song.lyrics)

  const game: Game = {
    song: { ...song, lyrics: text },
    ...parseLyrics(text),
    status: 'ready',
    vocalMode: options.vocalMode ?? 'flexible',
    timer: { mode: timerMode, duration, seconds: timerMode === 'countdown' ? duration : 0 },
  }
  if (game.vocalMode === 'omit') omitVocals(game)
  return game
}

/**
 * Cambia la letra de la partida en curso conservando lo ya acertado: toda
 * palabra que ya estuviera destapada (o con la inicial vista) lo sigue estando.
 * El reloj no se toca.
 */
export function replaceLyrics(game: Game, lyrics: string): void {
  const revealedByNorm = new Map<string, RevealType>()
  const peekedNorms = new Set<string>()
  for (const w of game.words) {
    if (w.revealed && w.revealed !== 'giveup') revealedByNorm.set(w.norm, w.revealed)
    else if (w.peeked) peekedNorms.add(w.norm)
  }

  const { text } = cleanLyrics(lyrics)
  const { lines, words } = parseLyrics(text)
  for (const w of words) {
    w.revealed = revealedByNorm.get(w.norm) ?? null
    w.peeked = !w.revealed && peekedNorms.has(w.norm)
  }

  game.song.lyrics = text
  game.lines = lines
  game.words = words
  if (game.vocalMode === 'omit') omitVocals(game)
  checkWin(game)
}

/** Borra una línea de la letra (p. ej. una que sobra) conservando el progreso. */
export function removeLine(game: Game, sourceIndex: number): void {
  const rawLines = game.song.lyrics.split('\n')
  if (sourceIndex < 0 || sourceIndex >= rawLines.length) return
  rawLines.splice(sourceIndex, 1)
  replaceLyrics(game, rawLines.join('\n'))
}

// ─── Jugar ───────────────────────────────────────────────────────────────────

/** Se puede escribir, pedir pistas, etc. */
export function isActive(game: Game): boolean {
  return game.status === 'ready' || game.status === 'playing'
}

export function isFinished(game: Game): boolean {
  return game.status === 'won' || game.status === 'gaveup' || game.status === 'timeup'
}

/**
 * Comprueba lo que ha escrito el jugador. Si coincide con alguna palabra
 * oculta, destapa todas sus apariciones y las devuelve (si no, lista vacía).
 * Lo primero que se escribe arranca el reloj.
 */
/**
 * ¿Lo escrito es el principio de alguna palabra oculta más larga?
 * ("de" mientras "dejar" sigue oculta). Sirve para esperar un poco antes de
 * comprobar, por si el jugador aún no ha terminado de escribir.
 */
export function couldBeLonger(game: Game, input: string): boolean {
  const norm = normalizeWord(input)
  if (!norm) return false
  return game.words.some((w) => !w.revealed && w.norm.length > norm.length && w.norm.startsWith(norm))
}

export function guess(game: Game, input: string): Word[] {
  if (!isActive(game)) return []
  const norm = normalizeWord(input)
  if (!norm) return []

  if (game.status === 'ready') game.status = 'playing'

  const flexible = game.vocalMode === 'flexible'
  const collapsed = collapseRepeats(norm)
  const family = flexible ? detectVocalFamily(input) : null

  const matches = game.words.filter((w) => {
    if (w.revealed) return false
    if (w.norm === norm) return true
    if (!flexible) return false
    if (family && w.vocalFamily === family) return true
    // "yeahhh" en la letra acepta "yeah", "yeahh"... (solo si la letra tenía repetidas)
    return collapsed.length >= 2 && w.collapsed === collapsed && w.norm !== w.collapsed
  })

  reveal(game, matches, 'guess')
  return matches
}

/**
 * Pista: destapa la primera palabra oculta de la letra (y todas las que son
 * iguales a ella). Devuelve las destapadas.
 */
export function hintNext(game: Game): Word[] {
  if (!isActive(game)) return []
  const next = game.words.find((w) => !w.revealed)
  if (!next) return []
  const same = game.words.filter((w) => !w.revealed && w.norm === next.norm)
  reveal(game, same, 'hint')
  return same
}

/**
 * Pista sobre una palabra concreta (al pulsar su casilla): la primera vez
 * enseña la inicial, la segunda la destapa.
 */
export function hintWord(game: Game, wordId: number): 'peeked' | 'revealed' | null {
  if (!isActive(game)) return null
  const word = game.words[wordId]
  if (!word || word.revealed) return null
  if (!word.peeked) {
    word.peeked = true
    return 'peeked'
  }
  reveal(game, [word], 'hint')
  return 'revealed'
}

/** Rendirse: destapa lo que falte (marcado como no acertado) y acaba. */
export function giveUp(game: Game): void {
  if (isFinished(game)) return
  revealRemainingAsMissed(game)
  game.status = 'gaveup'
}

export function togglePause(game: Game): void {
  if (game.status === 'playing') game.status = 'paused'
  else if (game.status === 'paused') game.status = 'playing'
}

// ─── Reloj ───────────────────────────────────────────────────────────────────

/** Avanza el reloj un segundo. Solo hace algo si la partida está en marcha. */
export function tick(game: Game): void {
  if (game.status !== 'playing') return
  if (game.timer.mode === 'stopwatch') {
    game.timer.seconds++
    return
  }
  game.timer.seconds = Math.max(0, game.timer.seconds - 1)
  if (game.timer.seconds === 0) {
    revealRemainingAsMissed(game)
    game.status = 'timeup'
  }
}

/**
 * Cambia el modo del reloj y lo pone a cero. La partida vuelve a "ready":
 * el reloj arrancará con la siguiente palabra que se escriba.
 */
export function setTimer(game: Game, mode: TimerMode, duration = game.timer.duration): void {
  if (isFinished(game)) return
  game.timer = { mode, duration, seconds: mode === 'countdown' ? duration : 0 }
  game.status = 'ready'
}

/** Segundos jugados, sea cual sea el modo del reloj. */
export function elapsedSeconds(game: Game): number {
  const { mode, duration, seconds } = game.timer
  return mode === 'countdown' ? duration - seconds : seconds
}

/**
 * Tras acabarse la cuenta atrás: vuelve a ocultar lo no acertado y sigue
 * jugando con cronómetro, contando desde el tiempo ya jugado.
 */
export function continueAfterTimeUp(game: Game): void {
  if (game.status !== 'timeup') return
  for (const w of game.words) {
    if (w.revealed === 'giveup') w.revealed = null
  }
  game.timer = { ...game.timer, mode: 'stopwatch', seconds: game.timer.duration }
  game.status = 'playing'
}

// ─── Expresiones vocales ─────────────────────────────────────────────────────

export function setVocalMode(game: Game, mode: VocalMode): void {
  if (game.vocalMode === mode) return
  game.vocalMode = mode
  if (mode === 'omit') {
    omitVocals(game)
  } else {
    for (const w of game.words) {
      if (w.revealed === 'omitted') w.revealed = null
    }
  }
}

// ─── Estadísticas ────────────────────────────────────────────────────────────

/** Las palabras omitidas (expresiones vocales en modo "omitir") no cuentan */
export function stats(game: Game) {
  const counted = game.words.filter((w) => w.revealed !== 'omitted')
  const total = counted.length
  const missed = counted.filter((w) => w.revealed === 'giveup').length
  const guessed = counted.filter((w) => w.revealed && w.revealed !== 'giveup').length
  const percent = total > 0 ? Math.round((guessed / total) * 100) : 0
  return { total, guessed, missed, percent }
}

// ─── Internas ────────────────────────────────────────────────────────────────

function reveal(game: Game, words: Word[], type: RevealType): void {
  for (const w of words) w.revealed = type
  checkWin(game)
}

function omitVocals(game: Game): void {
  for (const w of game.words) {
    if (w.vocalFamily && !w.revealed) w.revealed = 'omitted'
  }
  checkWin(game)
}

function revealRemainingAsMissed(game: Game): void {
  for (const w of game.words) {
    if (!w.revealed) w.revealed = 'giveup'
  }
}

function checkWin(game: Game): void {
  if (isFinished(game) || game.words.length === 0) return
  if (game.words.every((w) => w.revealed)) game.status = 'won'
}
