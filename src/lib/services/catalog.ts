/**
 * El "catálogo": junta los servicios en dos operaciones que usa la interfaz.
 *
 * - searchCatalog: busca a la vez en iTunes (canciones y portadas) y en
 *   LRCLIB (letras) y mezcla los resultados.
 * - resolveLyrics: consigue la letra de un resultado que aún no la tiene,
 *   probando varias fuentes en cascada.
 */
import { normalizeWord } from '../core'
import { searchItunes, type ItunesTrack } from './itunes'
import { findLrclibLyrics, searchLrclib, type LrclibTrack } from './lrclib'
import { findLyricsOvh } from './lyricsOvh'

export interface SearchResult {
  title: string
  artist: string
  album: string
  cover: string
  /** Fragmento de audio (solo los que vienen de iTunes) */
  preview: string
  /** Si ya la tenemos (venía en LRCLIB); si no, hay que usar resolveLyrics */
  lyrics: string | null
}

export async function searchCatalog(query: string): Promise<SearchResult[]> {
  const key = query.trim().toLowerCase()
  const [itunes, lrclib] = await Promise.all([searchItunes(key), searchLrclib(key)])
  return mergeResults(itunes, lrclib).slice(0, 12)
}

/**
 * Mezcla ambas listas: primero los de iTunes (con la letra de LRCLIB si la
 * encontramos), y después los de LRCLIB que iTunes no tenía. Sin duplicados
 * ni recopilatorios.
 */
export function mergeResults(itunes: ItunesTrack[], lrclib: LrclibTrack[]): SearchResult[] {
  const results: SearchResult[] = []
  const seen = new Set<string>()

  const add = (r: SearchResult) => {
    const key = songKey(r.title, r.artist)
    if (seen.has(key) || isCompilation(r)) return
    seen.add(key)
    results.push(r)
  }

  for (const t of itunes) {
    add({ ...t, lyrics: findMatchingLyrics(t, lrclib) })
  }
  for (const l of lrclib) {
    add({ ...l, title: tidyTitle(l.title, l.artist), cover: '', preview: '' })
  }
  return results
}

/** Busca en los resultados de LRCLIB la letra de una canción de iTunes. */
function findMatchingLyrics(track: ItunesTrack, lrclib: LrclibTrack[]): string | null {
  const title = normalizeWord(track.title)
  const artist = normalizeWord(track.artist)
  const looselyEqual = (a: string, b: string) => a.length > 0 && b.length > 0 && (a.includes(b) || b.includes(a))

  const exact = lrclib.find((l) => normalizeWord(l.title) === title && normalizeWord(l.artist) === artist)
  const loose = lrclib.find(
    (l) => looselyEqual(normalizeWord(l.title), title) && looselyEqual(normalizeWord(l.artist), artist),
  )
  return (exact ?? loose)?.lyrics ?? null
}

/**
 * Consigue la letra de una canción probando LRCLIB y después lyrics.ovh.
 * Devuelve null si nadie la tiene.
 */
export async function resolveLyrics(result: SearchResult): Promise<string | null> {
  if (result.lyrics) return result.lyrics
  const title = cleanTitle(result.title)
  return (await findLrclibLyrics(title, result.artist)) ?? (await findLyricsOvh(title, result.artist))
}

/** "Canción (Remastered 2011) - Live" → "Canción", para buscar mejor la letra */
export function cleanTitle(title: string): string {
  return title
    .replace(/\s*[([].*?[)\]]/g, '')
    .replace(/\s+-\s+.*$/, '')
    .trim()
}

/**
 * Arregla títulos subidos a LRCLIB desde YouTube y similares:
 * "Artista - Canción (Official Audio)" → "Canción"
 * "Canción - Artista" → "Canción"
 */
export function tidyTitle(title: string, artist: string): string {
  let t = title
  const prefix = `${artist} - `
  const suffix = ` - ${artist}`
  if (artist && t.toLowerCase().startsWith(prefix.toLowerCase())) t = t.slice(prefix.length)
  if (artist && t.toLowerCase().endsWith(suffix.toLowerCase())) t = t.slice(0, -suffix.length)
  t = t.replace(/\s*[([][^)\]]*\b(official|oficial|video|audio|lyrics?|letra|visualizer|videoclip)\b[^)\]]*[)\]]/gi, '')
  return t.trim() || title
}

function songKey(title: string, artist: string): string {
  return `${normalizeWord(artist)}_${normalizeWord(title)}`
}

const COMPILATION_PATTERNS = [
  'new music friday',
  'tracklist',
  'top 50',
  'top 100',
  'billboard hot',
  'spotify singles',
  'genius traducciones',
  'genius translations',
  'lanzamientos de la semana',
]

/** Listas y recopilatorios que aparecen como si fueran canciones */
export function isCompilation({ title, artist, album }: { title: string; artist: string; album: string }): boolean {
  const a = artist.toLowerCase()
  if (a === 'spotify' || a === 'genius') return true
  const all = `${title} ${artist} ${album}`.toLowerCase()
  return COMPILATION_PATTERNS.some((p) => all.includes(p))
}
