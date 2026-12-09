/**
 * Buscador de iTunes: el mejor para encontrar canciones y portadas, pero no
 * tiene letras. https://performance-partners.apple.com/search-api
 */
import { fetchJson, memoize } from './http'

export interface ItunesTrack {
  title: string
  artist: string
  album: string
  cover: string
}

interface ItunesResponse {
  results?: { trackName?: string; artistName?: string; collectionName?: string; artworkUrl100?: string }[]
}

const LIMIT = 12

export const searchItunes = memoize(async (query: string): Promise<ItunesTrack[]> => {
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&entity=song&limit=${LIMIT}`
  // Si iTunes nos limita (pasa tras muchas búsquedas seguidas) responde sin
  // permisos CORS; en ese caso probamos por JSONP, que no los necesita.
  const data = (await fetchJson<ItunesResponse>(url, 4000)) ?? (await jsonp<ItunesResponse>(url))

  return (data?.results ?? [])
    .filter((t) => t.trackName && t.artistName)
    .map((t) => ({
      title: t.trackName!,
      artist: t.artistName!,
      album: t.collectionName ?? '',
      // La URL trae el tamaño dentro; pedimos 300x300 en vez de 100x100
      cover: t.artworkUrl100?.replace('100x100bb', '300x300bb') ?? '',
    }))
})

/**
 * JSONP: en vez de fetch, se añade un <script> cuya respuesta llama a una
 * función nuestra con los datos. Es un truco antiguo, pero iTunes lo admite.
 */
function jsonp<T>(url: string, timeoutMs = 4000): Promise<T | null> {
  return new Promise((resolve) => {
    const callbackName = `__itunes_${Date.now()}_${Math.floor(Math.random() * 1e6)}`
    const script = document.createElement('script')
    const w = window as unknown as Record<string, unknown>

    const finish = (data: T | null) => {
      clearTimeout(timer)
      delete w[callbackName]
      script.remove()
      resolve(data)
    }
    const timer = setTimeout(() => finish(null), timeoutMs)

    w[callbackName] = (data: T) => finish(data)
    script.onerror = () => finish(null)
    script.src = `${url}&callback=${callbackName}`
    document.head.appendChild(script)
  })
}
