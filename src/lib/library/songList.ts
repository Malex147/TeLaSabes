/**
 * Lógica pura de las listas de canciones (guardadas y recientes), sin
 * localStorage ni Svelte, para poder probarla con tests.
 */
import { normalizeWord, type Song } from '../core'

export interface StoredSong extends Song {
  id: string
  /** Cuándo se añadió (o se jugó, en recientes) */
  addedAt: number
}

/** Dos canciones son "la misma" si coinciden título y artista normalizados */
export function sameSong(a: Pick<Song, 'title' | 'artist'>, b: Pick<Song, 'title' | 'artist'>): boolean {
  return normalizeWord(a.title) === normalizeWord(b.title) && normalizeWord(a.artist) === normalizeWord(b.artist)
}

/**
 * Pone la canción la primera de la lista (quitándola de donde estuviera) y
 * recorta la lista a `max` elementos. Devuelve una lista nueva.
 */
export function addToList(list: StoredSong[], song: Song, max: number, now = Date.now()): StoredSong[] {
  const entry: StoredSong = {
    id: `${now}-${Math.random().toString(36).slice(2, 8)}`,
    title: song.title,
    artist: song.artist,
    cover: song.cover ?? '',
    lyrics: song.lyrics,
    addedAt: now,
  }
  if (song.preview) entry.preview = song.preview
  return [entry, ...list.filter((s) => !sameSong(s, song))].slice(0, max)
}

/** Filtra por texto en título o artista (sin tildes ni mayúsculas) */
export function filterList(list: StoredSong[], text: string): StoredSong[] {
  const q = normalizeWord(text)
  if (!q) return list
  return list.filter((s) => normalizeWord(`${s.title}${s.artist}`).includes(q))
}

/** Lee una lista guardada como JSON, descartando lo que no tenga buena pinta */
export function parseList(raw: string | null): StoredSong[] {
  if (!raw) return []
  try {
    const data: unknown = JSON.parse(raw)
    if (!Array.isArray(data)) return []
    return data.filter(
      (s): s is StoredSong =>
        typeof s?.id === 'string' &&
        typeof s?.title === 'string' &&
        typeof s?.artist === 'string' &&
        typeof s?.lyrics === 'string',
    )
  } catch {
    return []
  }
}
