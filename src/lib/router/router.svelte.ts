/**
 * La pantalla actual, sincronizada con la dirección (ver routes.ts).
 * - router.route: la pantalla actual. Es $state, así que la página se
 *   actualiza sola cuando cambia, también al pulsar atrás o adelante.
 * - router.go(...): ir a otra pantalla. Crea una entrada en el historial,
 *   salvo con { replace: true } (para cambios que no merecen un "atrás").
 */
import { parseHash, toHash, type Route } from './routes'

function createRouter() {
  let route = $state<Route>(parseHash(location.hash))

  // Atrás, adelante, o una dirección escrita a mano
  window.addEventListener('hashchange', () => {
    route = parseHash(location.hash)
  })

  function go(next: Route, { replace = false } = {}) {
    const hash = toHash(next)
    if (hash === toHash(route)) return // ya estamos ahí: no repetir la entrada
    if (replace) {
      // replaceState no lanza hashchange: actualizamos a mano
      history.replaceState(history.state, '', hash)
      route = next
    } else {
      location.hash = hash // lanza hashchange, que actualiza route
    }
  }

  return {
    get route() {
      return route
    },
    go,
  }
}

export const router = createRouter()

/** Cada apertura de un diálogo marca su entrada del historial con un número distinto */
let dialogCount = 0

/**
 * Abre un <dialog> de modo que el botón atrás (sobre todo el de Android) lo
 * cierre, en vez de cambiar de pantalla con la ventana aún abierta.
 * Para eso se añade una entrada al historial mientras está abierto: al pulsar
 * atrás se quita esa entrada y cerramos el diálogo; si se cierra de otra forma
 * (botón, Escape), la quitamos nosotros con history.back().
 *
 * El número sirve porque el evento "close" llega un poco después: si el
 * diálogo se vuelve a abrir antes, el "close" atrasado no debe quitar la
 * entrada de la apertura nueva (sería un atrás de más).
 */
export function openDialog(dialog: HTMLDialogElement) {
  const id = ++dialogCount
  dialog.showModal()
  history.pushState({ dialog: id }, '')

  const onBack = () => dialog.close()
  window.addEventListener('popstate', onBack, { once: true })
  dialog.addEventListener(
    'close',
    () => {
      window.removeEventListener('popstate', onBack)
      if (history.state?.dialog === id) history.back()
    },
    { once: true },
  )
}
