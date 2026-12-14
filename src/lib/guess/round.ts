/**
 * "Adivina la canción", en dos modos:
 * - Por letra: se enseña una estrofa y se pueden pedir más.
 * - Por sonido: suena 1 s del fragmento de iTunes y se puede pedir más tiempo.
 *
 * Igual que core/, son datos y funciones normales (sin Svelte) para poder
 * probarlo; la pantalla guarda la ronda en un $state y llama a estas funciones.
 */
import { cleanLyrics, normalizeWord, tokenizeLine, type Song } from '../core'
import { cleanTitle } from '../services/catalog'

/** Lo que se pone en lugar del título cuando aparece en una estrofa */
export const HIDDEN = '•••'

export type RoundStatus = 'playing' | 'won' | 'lost'
export type GuessMode = 'lyrics' | 'audio'

/** Segundos que suenan en cada pista del modo por sonido */
export const AUDIO_STEPS = [1, 2, 4, 7, 11, 16]

export interface Attempt {
  title: string
  artist: string
  correct: boolean
}

export interface Round {
  song: Song
  mode: GuessMode
  /** Por letra: estrofas en el orden en que se enseñan (cada una, sus versos) */
  stanzas: string[][]
  /** Cuántas pistas hay en total (estrofas, o pasos de AUDIO_STEPS) */
  total: number
  /** Cuántas pistas se han dado ya (al menos 1) */
  shown: number
  attempts: Attempt[]
  status: RoundStatus
}

/** Estrofas con menos palabras que esto no dan pistas ("oh oh oh") */
const MIN_WORDS = 6
/** Tamaño de las estrofas: de 3 a 6 versos; las que se parten, en trozos de unos 4 */
const MIN_LINES = 3
const MAX_LINES = 6
const TARGET_LINES = 4
/** Dos bloques que comparten tanto de su vocabulario son el mismo estribillo con algún cambio */
const SAME_STANZA = 0.8

/**
 * Trocea la letra en estrofas de tamaño parecido (3 a 6 versos), para que la
 * dificultad dependa de la canción y no de cómo se subió la letra:
 * 1. Bloques separados por líneas en blanco.
 * 2. Fuera los repetidos, aunque cambien un poco (el estribillo sale una vez).
 * 3. Los bloques cortos (1 o 2 versos) se unen al siguiente.
 * 4. Los largos se parten en trozos iguales: 9 versos → 5 + 4, no 4 + 4 + 1.
 */
export function splitStanzas(lyrics: string): string[][] {
  const blocks = cleanLyrics(lyrics)
    .text.split(/\n\s*\n/)
    .map((block) =>
      block
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean),
    )
    .filter((block) => block.length > 0)

  return mergeShort(dropRepeats(blocks)).flatMap((block) =>
    block.length > MAX_LINES ? splitEvenly(block, Math.round(block.length / TARGET_LINES)) : [block],
  )
}

const wordSet = (block: string[]) => new Set(block.flatMap(tokenizeLine).map(normalizeWord).filter(Boolean))

/** Parecido entre dos bloques: palabras en común entre palabras en total (índice de Jaccard, de 0 a 1) */
function similarity(a: Set<string>, b: Set<string>): number {
  const shared = [...a].filter((w) => b.has(w)).length
  const total = a.size + b.size - shared
  return total === 0 ? 0 : shared / total
}

/** Quita los bloques iguales o casi iguales a uno anterior */
function dropRepeats(blocks: string[][]): string[][] {
  const kept: { block: string[]; words: Set<string> }[] = []
  for (const block of blocks) {
    const words = wordSet(block)
    if (!kept.some((k) => similarity(k.words, words) >= SAME_STANZA)) kept.push({ block, words })
  }
  return kept.map((k) => k.block)
}

/** Une los bloques de menos de MIN_LINES versos al siguiente (el último, al anterior) */
function mergeShort(blocks: string[][]): string[][] {
  const result: string[][] = []
  let pending: string[] = []
  for (const block of blocks) {
    const joined = [...pending, ...block]
    if (joined.length < MIN_LINES) {
      pending = joined
    } else {
      result.push(joined)
      pending = []
    }
  }
  if (pending.length > 0) {
    if (result.length > 0) result.push([...result.pop()!, ...pending])
    else result.push(pending)
  }
  return result
}

/** Parte en `parts` trozos lo más iguales posible: 10 en 3 → 4, 3, 3 */
function splitEvenly<T>(list: T[], parts: number): T[][] {
  const base = Math.floor(list.length / parts)
  const extra = list.length % parts
  const result: T[][] = []
  let start = 0
  for (let i = 0; i < parts; i++) {
    const size = base + (i < extra ? 1 : 0)
    result.push(list.slice(start, start + size))
    start += size
  }
  return result
}

const WORD = /[\p{L}\p{M}\p{N}]+(?:['’‘ʼ][\p{L}\p{M}\p{N}]+)*/gu

/**
 * Tapa el título en un verso: "Te quiero, ama, ama, ama" con el título
 * "Ama, Ama, Ama y Ensancha el Alma" no cambia, pero con "Ama" quedaría
 * "Te quiero, •••, •••, •••". Ignora tildes, mayúsculas y puntuación.
 */
export function maskTitle(line: string, title: string): string {
  const titleWords = tokenizeLine(cleanTitle(title)).map(normalizeWord).filter(Boolean)
  if (titleWords.length === 0) return line

  const tokens = [...line.matchAll(WORD)].map((m) => ({
    norm: normalizeWord(m[0]),
    start: m.index,
    end: m.index + m[0].length,
  }))
  let result = ''
  let last = 0
  for (let i = 0; i + titleWords.length <= tokens.length;) {
    if (titleWords.every((w, k) => tokens[i + k].norm === w)) {
      result += line.slice(last, tokens[i].start) + HIDDEN
      last = tokens[i + titleWords.length - 1].end
      i += titleWords.length
    } else {
      i++
    }
  }
  return result + line.slice(last)
}

function shuffled<T>(list: T[], random: () => number): T[] {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

/**
 * Prepara una ronda: estrofas sin repetir (el estribillo sale una vez), al
 * azar, dejando para el final las que contienen el título (y con él tapado).
 * Devuelve null si la letra no da para ninguna pista.
 */
export function createRound(song: Song, random: () => number = Math.random): Round | null {
  const seen = new Set<string>()
  const withTitle: string[][] = []
  const withoutTitle: string[][] = []

  for (const stanza of splitStanzas(song.lyrics)) {
    const words = stanza.flatMap(tokenizeLine)
    const key = words.map(normalizeWord).join(' ')
    if (words.length < MIN_WORDS || seen.has(key)) continue
    seen.add(key)

    const masked = stanza.map((line) => maskTitle(line, song.title))
    const hasTitle = masked.some((line, i) => line !== stanza[i])
    ;(hasTitle ? withTitle : withoutTitle).push(masked)
  }

  const stanzas = [...shuffled(withoutTitle, random), ...shuffled(withTitle, random)]
  if (stanzas.length === 0) return null
  return { song, mode: 'lyrics', stanzas, total: stanzas.length, shown: 1, attempts: [], status: 'playing' }
}

/** Ronda por sonido. Devuelve null si la canción no tiene fragmento de audio. */
export function createAudioRound(song: Song): Round | null {
  if (!song.preview) return null
  return { song, mode: 'audio', stanzas: [], total: AUDIO_STEPS.length, shown: 1, attempts: [], status: 'playing' }
}

/** Segundos que se pueden escuchar ahora (modo por sonido) */
export const clipSeconds = (round: Round) => AUDIO_STEPS[round.shown - 1]

/** Da una pista más. Devuelve false si ya no quedan o la ronda ha terminado. */
export function showMore(round: Round): boolean {
  if (round.status !== 'playing' || round.shown >= round.total) return false
  round.shown++
  return true
}

const sameTitle = (a: string, b: string) => normalizeWord(cleanTitle(a)) === normalizeWord(cleanTitle(b))

function sameArtist(a: string, b: string): boolean {
  const x = normalizeWord(a)
  const y = normalizeWord(b)
  return x.length > 0 && y.length > 0 && (x.includes(y) || y.includes(x))
}

/**
 * ¿La respuesta es la canción? Si trae artista (elegida de la lista), se
 * comprueban título y artista; si solo trae título (escrita a mano), el título.
 */
export function isSameSong(answer: { title: string; artist?: string }, song: Song): boolean {
  if (!sameTitle(answer.title, song.title)) return false
  return !answer.artist || sameArtist(answer.artist, song.artist)
}

/** Comprueba una respuesta y la apunta. Devuelve si era correcta. */
export function answer(round: Round, guess: { title: string; artist?: string }): boolean {
  if (round.status !== 'playing' || !guess.title.trim()) return false
  const correct = isSameSong(guess, round.song)
  round.attempts.push({ title: guess.title.trim(), artist: guess.artist ?? '', correct })
  if (correct) round.status = 'won'
  return correct
}

export function giveUp(round: Round): void {
  if (round.status === 'playing') round.status = 'lost'
}

/** Fallos hasta ahora (para el resumen final) */
export const misses = (round: Round) => round.attempts.filter((a) => !a.correct).length
