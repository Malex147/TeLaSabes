/** Las listas del jugador, guardadas en el navegador (ver playlist.ts) */
import { parsePlaylists, type ListSong, type Playlist } from './playlist'

const STORAGE_KEY = 'telasabes:playlists'

function load(): Playlist[] {
  try {
    return parsePlaylists(localStorage.getItem(STORAGE_KEY))
  } catch {
    return []
  }
}

function createPlaylists() {
  let items = $state<Playlist[]>(load())

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      // Sin almacenamiento: duran hasta cerrar la pestaña
    }
  }

  return {
    get items() {
      return items
    },
    get(id: string | null): Playlist | undefined {
      return items.find((p) => p.id === id)
    },
    /** Crea una lista y devuelve su id */
    add(name: string, songs: ListSong[]): string {
      const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
      items = [...items, { id, name, songs, createdAt: Date.now() }]
      save()
      return id
    },
    update(id: string, name: string, songs: ListSong[]) {
      items = items.map((p) => (p.id === id ? { ...p, name, songs } : p))
      save()
    },
    remove(id: string) {
      items = items.filter((p) => p.id !== id)
      save()
    },
  }
}

export const playlists = createPlaylists()
