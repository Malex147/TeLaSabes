/**
 * Ajustes compartidos por toda la app y guardados en el navegador.
 *
 * `settings` es un objeto $state: cualquier componente puede leerlo o
 * cambiarlo (settings.vocalMode = 'omit') y el cambio se guarda solo gracias
 * al $effect de abajo.
 */
import { parseSettings, type Settings } from './settingsData'

const STORAGE_KEY = 'telasabes:settings'

function load(): Settings {
  try {
    return parseSettings(localStorage.getItem(STORAGE_KEY))
  } catch {
    return parseSettings(null)
  }
}

export const settings = $state<Settings>(load())

// $effect.root crea un efecto fuera de un componente (que vive toda la app).
// Cada vez que cambia cualquier ajuste, se vuelve a guardar.
$effect.root(() => {
  $effect(() => {
    const json = JSON.stringify(settings) // leerlo entero = depender de todo
    try {
      localStorage.setItem(STORAGE_KEY, json)
    } catch {
      // Sin almacenamiento: los ajustes duran hasta cerrar la pestaña
    }
  })
})
