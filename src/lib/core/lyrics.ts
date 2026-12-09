/**
 * Todo lo que tiene que ver con el texto de la letra: limpiarlo y partirlo
 * en líneas y palabras para el tablero.
 */
import { collapseRepeats, fixHomoglyphs, normalizeWord } from './normalize'
import { detectVocalFamily, type VocalFamily } from './vocals'

/** Cómo se destapó una palabra (cada una se pinta de un color distinto). */
export type RevealType = 'guess' | 'hint' | 'giveup' | 'omitted'

export interface Word {
  id: number
  /** Tal cual aparece en la letra: "Corazón" */
  text: string
  /** Forma normalizada para comparar: "corazon" */
  norm: string
  /** Sin letras repetidas: "yeahhh" → "yeah" */
  collapsed: string
  vocalFamily: VocalFamily | null
  /** null mientras esté oculta */
  revealed: RevealType | null
  /** El jugador ha pedido ver la primera letra */
  peeked: boolean
}

export type Line =
  | { kind: 'break' }
  /** sourceIndex: posición de la línea en el texto, para poder borrarla */
  | { kind: 'verse'; sourceIndex: number; wordIds: number[] }

/** Líneas que Genius añade y que no son parte de la canción. */
const JUNK_LINES = [
  /^\d+\s*Contributors/i,
  /^Translations$/i,
  /^You might also like$/i,
  /^See .* Live$/i,
  /^Get tickets as low as \$\d+/i,
  /^\d*\s*Embed$/i,
  /^Paroles de la chanson .* par /i,
]

/**
 * Limpia una letra copiada de Genius u otra web: quita [Estribillo],
 * [Verse 1], (x2), cabeceras y pies de página, y deja como mucho una línea en
 * blanco seguida. Nunca borra versos de la canción.
 */
export function cleanLyrics(raw: string): { text: string; removed: number } {
  let removed = 0
  const count = () => {
    removed++
    return ''
  }

  const lines = fixHomoglyphs(raw)
    .replace(/\r\n/g, '\n')
    .replace(/\[[^\]]*\]/g, count) // [Estribillo], [Verse 1: Artista]...
    .replace(/\(\s*x\d+\s*\)/gi, count) // (x2), (x3)...
    .split('\n')

  const kept: string[] = []
  for (const line of lines) {
    if (JUNK_LINES.some((re) => re.test(line.trim()))) {
      removed++
      continue
    }
    kept.push(
      line
        .replace(/You might also like/gi, count)
        .replace(/\d*\s*Embed$/gi, count)
        .trimEnd(),
    )
  }

  const text = kept
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
  return { text, removed }
}

/**
 * Parte una línea en palabras. Las tildes, la ñ y los apóstrofes internos se
 * quedan dentro de la palabra ("don't", "pa'l"); la puntuación se descarta.
 */
export function tokenizeLine(line: string): string[] {
  const unified = fixHomoglyphs(line).replace(/(?<=[\p{L}\p{N}])[’‘ʼ](?=[\p{L}\p{N}])/gu, "'")
  return unified.match(/[\p{L}\p{M}\p{N}]+(?:'[\p{L}\p{M}\p{N}]+)*/gu) ?? []
}

/**
 * Convierte una letra (ya limpia) en las líneas y palabras del tablero.
 * Las palabras empiezan todas ocultas.
 */
export function parseLyrics(text: string): { lines: Line[]; words: Word[] } {
  const lines: Line[] = []
  const words: Word[] = []

  text.split('\n').forEach((rawLine, sourceIndex) => {
    if (!rawLine.trim()) {
      lines.push({ kind: 'break' })
      return
    }

    const wordIds: number[] = []
    for (const token of tokenizeLine(rawLine)) {
      const norm = normalizeWord(token)
      if (!norm) continue // p. ej. una palabra solo con caracteres no latinos
      const id = words.length
      words.push({
        id,
        text: token,
        norm,
        collapsed: collapseRepeats(norm),
        vocalFamily: detectVocalFamily(token),
        revealed: null,
        peeked: false,
      })
      wordIds.push(id)
    }

    if (wordIds.length > 0) lines.push({ kind: 'verse', sourceIndex, wordIds })
  })

  return { lines, words }
}
