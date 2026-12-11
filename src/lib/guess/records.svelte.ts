/**
 * Los récords de Adivinar, guardados en el navegador (como los ajustes).
 * Para apuntar una ronda: guessRecords.add(clave, nombre, resultado).
 */
import { addResult, parseRecords, type Records } from './score'

const STORAGE_KEY = 'telasabes:guess-records'

function load(): Records {
  try {
    return parseRecords(localStorage.getItem(STORAGE_KEY))
  } catch {
    return {}
  }
}

function createGuessRecords() {
  let records = $state<Records>(load())

  return {
    get all() {
      return records
    },
    /** Apunta una ronda y la guarda. Devuelve si se ha batido la mejor racha. */
    add(key: string, label: string, result: { won: boolean; points: number }): boolean {
      const next = addResult(records, key, label, result)
      records = next.records
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(records))
      } catch {
        // Sin almacenamiento: duran hasta cerrar la pestaña
      }
      return next.newBest
    },
  }
}

export const guessRecords = createGuessRecords()
