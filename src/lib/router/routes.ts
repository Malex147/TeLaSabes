/**
 * Las pantallas de la app y su dirección. Se usa la parte de la URL tras el
 * "#" (el hash): el navegador la guarda en el historial, así que los botones
 * atrás y adelante funcionan, y no hace falta configurar nada en el servidor.
 *
 *   #/                  inicio
 *   #/jugar             la partida en curso
 *   #/adivinar          adivinar la canción
 *   #/canciones/buscar  (o /azar, /guardadas, /pegar)
 *   #/records           tus récords
 */

export type SongsTab = 'search' | 'random' | 'saved' | 'paste'

export type Route =
  { view: 'home' } | { view: 'play' } | { view: 'guess' } | { view: 'songs'; tab: SongsTab } | { view: 'records' }

const TAB_SLUGS: Record<SongsTab, string> = {
  search: 'buscar',
  random: 'azar',
  saved: 'guardadas',
  paste: 'pegar',
}

export function toHash(route: Route): string {
  switch (route.view) {
    case 'home':
      return '#/'
    case 'play':
      return '#/jugar'
    case 'guess':
      return '#/adivinar'
    case 'songs':
      return `#/canciones/${TAB_SLUGS[route.tab]}`
    case 'records':
      return '#/records'
  }
}

/** Cualquier dirección que no se reconozca lleva al inicio */
export function parseHash(hash: string): Route {
  const [page, sub] = hash.replace(/^#\/?/, '').split('/')
  switch (page) {
    case 'jugar':
      return { view: 'play' }
    case 'adivinar':
      return { view: 'guess' }
    case 'records':
      return { view: 'records' }
    case 'canciones': {
      const tab = (Object.keys(TAB_SLUGS) as SongsTab[]).find((t) => TAB_SLUGS[t] === sub)
      return { view: 'songs', tab: tab ?? 'search' }
    }
    default:
      return { view: 'home' }
  }
}
