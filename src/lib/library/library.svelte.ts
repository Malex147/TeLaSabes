/**
 * Guardadas y recientes, compartidas por toda la app y guardadas en el
 * navegador (localStorage).
 *
 * Los archivos `.svelte.ts` pueden usar $state fuera de un componente. Así
 * `saved.items` es reactivo: cualquier componente que lo lea se repinta solo
 * cuando cambia, aunque el cambio venga de otro componente.
 */
import type { Song } from '../core'
import { addToList, parseList, sameSong, type StoredSong } from './songList'

function createSongList(storageKey: string, max: number) {
  let items = $state<StoredSong[]>(load())

  function load(): StoredSong[] {
    try {
      return parseList(localStorage.getItem(storageKey))
    } catch {
      return [] // p. ej. navegador en modo privado sin almacenamiento
    }
  }

  function persist() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(items))
    } catch {
      // Sin espacio o sin permiso: la lista sigue funcionando en memoria
    }
  }

  return {
    // Un "getter": se lee como una propiedad (saved.items) pero siempre
    // devuelve el valor actual de la variable reactiva.
    get items() {
      return items
    },
    add(song: Song) {
      items = addToList(items, song, max)
      persist()
    },
    remove(id: string) {
      items = items.filter((s) => s.id !== id)
      persist()
    },
    clear() {
      items = []
      persist()
    },
    has(song: Pick<Song, 'title' | 'artist'>) {
      return items.some((s) => sameSong(s, song))
    },
    removeSong(song: Pick<Song, 'title' | 'artist'>) {
      items = items.filter((s) => !sameSong(s, song))
      persist()
    },
  }
}

/** Canciones que el jugador ha guardado (máx. 40) */
export const saved = createSongList('telasabes:saved', 40)

/** Últimas canciones jugadas (máx. 3) */
export const recent = createSongList('telasabes:recent', 3)
