/** Los récords por canción, guardados en el navegador (ver songRecords.ts) */
import { addScore, parseSongRecords, songRecordKey, type SongRecords } from './songRecords'

const STORAGE_KEY = 'telasabes:song-records'

function load(): SongRecords {
  try {
    return parseSongRecords(localStorage.getItem(STORAGE_KEY))
  } catch {
    return {}
  }
}

function createSongRecords() {
  let records = $state<SongRecords>(load())

  return {
    get all() {
      return records
    },
    /** Mejor puntuación de una canción (null si nunca se ha terminado) */
    best(song: { title: string; artist: string }): number | null {
      return records[songRecordKey(song)]?.best ?? null
    },
    /** Apunta una partida terminada y la guarda si es récord */
    add(song: { title: string; artist: string }, points: number) {
      const result = addScore(records, song, points)
      if (result.newBest) {
        records = result.records
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(records))
        } catch {
          // Sin almacenamiento: duran hasta cerrar la pestaña
        }
      }
      return { previousBest: result.previousBest, newBest: result.newBest }
    },
  }
}

export const songRecords = createSongRecords()
