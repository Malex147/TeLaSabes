/**
 * Listas de canciones pegadas por el jugador ("Mis listas"), para elegir al
 * azar solo entre ellas. Aquí, sin Svelte ni localStorage: leer el texto
 * pegado y validar lo guardado.
 *
 * Formatos que se entienden:
 * - Una canción por línea: "Artista - Canción" (vale también con – o —, y
 *   con números delante: "1. Artista - Canción").
 * - Una tabla con cabecera, en CSV (como la que exportan Exportify y otras
 *   herramientas desde una playlist de Spotify) o copiada de una hoja de
 *   cálculo (columnas separadas por tabuladores). Basta con que tenga una
 *   columna de título y otra de artista.
 */
import { normalizeWord } from '../core'
import { cleanTitle } from '../services/catalog'

export interface ListSong {
  title: string
  artist: string
}

export interface Playlist {
  id: string
  name: string
  songs: ListSong[]
  createdAt: number
}

export interface ParsedList {
  songs: ListSong[]
  /** Líneas que no se han entendido, para enseñárselas al jugador */
  skipped: string[]
}

/** Más que suficiente para jugar, y así no se llena el almacenamiento */
export const MAX_SONGS = 2000

const songKey = (s: ListSong) => `${normalizeWord(s.artist)}_${normalizeWord(cleanTitle(s.title))}`

/** Lee lo que se ha pegado: CSV de Exportify o líneas "Artista - Canción" */
export function parsePlaylist(text: string): ParsedList {
  const lines = text.split(/\r?\n/).filter((l) => l.trim())
  const parsed = parseTable(lines) ?? parseLines(lines)

  // Sin repetidas (la misma canción puede estar dos veces en una playlist)
  const seen = new Set<string>()
  const songs = parsed.songs.filter((s) => {
    const key = songKey(s)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
  return { songs: songs.slice(0, MAX_SONGS), skipped: parsed.skipped }
}

/** "1. Artista - Canción" → { artist: 'Artista', title: 'Canción' } */
function parseLines(lines: string[]): ParsedList {
  const songs: ListSong[] = []
  const skipped: string[] = []
  for (const line of lines) {
    const clean = line
      .trim()
      .replace(/^\d+\s*[.)-]?\s+/, '') // numeración delante
      .replace(/^["']|["']$/g, '')
    // Se parte por el primer guion con espacios: "Canción - Remastered" queda en el título
    const match = clean.match(/^(.+?)\s+[-–—]\s+(.+)$/)
    const artist = match?.[1].trim()
    const title = match?.[2].trim()
    if (artist && title) songs.push({ artist, title })
    else skipped.push(line.trim())
  }
  return { songs, skipped }
}

/** Nombres de columna que se reconocen (en minúsculas) */
const TITLE_COLUMNS = [
  'track name',
  'track',
  'title',
  'song',
  'song name',
  'name',
  'título',
  'titulo',
  'canción',
  'cancion',
]
const ARTIST_COLUMNS = ['artist name(s)', 'artist name', 'artist', 'artists', 'artista', 'artistas']

/** Una tabla con cabecera (CSV o con tabuladores). null si la primera línea no es una cabecera */
function parseTable(lines: string[]): ParsedList | null {
  if (lines.length === 0) return null
  const split = lines[0].includes('\t') ? (l: string) => l.split('\t') : splitCsvLine
  const header = split(lines[0]).map((c) => c.trim().toLowerCase())
  const titleAt = header.findIndex((c) => TITLE_COLUMNS.includes(c))
  const artistAt = header.findIndex((c) => ARTIST_COLUMNS.includes(c))
  if (titleAt < 0 || artistAt < 0) return null

  const songs: ListSong[] = []
  const skipped: string[] = []
  for (const line of lines.slice(1)) {
    const columns = split(line)
    const title = columns[titleAt]?.trim()
    // Con varios artistas (separados por comas o ;) basta el primero para buscar la letra
    const artist = columns[artistAt]?.split(/[,;]/)[0].trim()
    if (title && artist) songs.push({ title, artist })
    else skipped.push(line.trim())
  }
  return { songs, skipped }
}

/** Parte una línea de CSV respetando las comillas ("a, b" es una sola columna) */
export function splitCsvLine(line: string): string[] {
  const columns: string[] = []
  let current = ''
  let quoted = false
  for (let i = 0; i < line.length; i++) {
    const c = line[i]
    if (quoted) {
      if (c === '"' && line[i + 1] === '"') {
        current += '"' // comilla escapada: ""
        i++
      } else if (c === '"') quoted = false
      else current += c
    } else if (c === '"') quoted = true
    else if (c === ',') {
      columns.push(current)
      current = ''
    } else current += c
  }
  columns.push(current)
  return columns
}

/** Vuelve a escribir la lista como texto, para editarla */
export const playlistToText = (songs: ListSong[]) => songs.map((s) => `${s.artist} - ${s.title}`).join('\n')

/** Lee las listas guardadas, descartando lo que no tenga la forma esperada */
export function parsePlaylists(raw: string | null): Playlist[] {
  try {
    const data: unknown = JSON.parse(raw ?? '[]')
    if (!Array.isArray(data)) return []
    return data.filter(
      (p): p is Playlist =>
        !!p &&
        typeof p.id === 'string' &&
        typeof p.name === 'string' &&
        Array.isArray(p.songs) &&
        p.songs.every((s: unknown) => {
          const song = s as Partial<ListSong> | null
          return typeof song?.title === 'string' && typeof song.artist === 'string'
        }),
    )
  } catch {
    return []
  }
}
