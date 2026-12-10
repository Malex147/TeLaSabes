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
  /** Fragmento de audio de unos 30 s (.m4a); vacío si no tiene */
  preview: string
}

export interface ItunesArtist {
  id: number
  name: string
  genre: string
}

interface ItunesItem {
  wrapperType?: string
  trackName?: string
  artistName?: string
  artistId?: number
  collectionName?: string
  artworkUrl100?: string
  previewUrl?: string
  primaryGenreName?: string
}

interface ItunesResponse {
  results?: ItunesItem[]
}

const BASE = 'https://itunes.apple.com'

/** Búsqueda libre de canciones ("bohemian rhapsody queen") */
export const searchItunes = memoize(async (query: string): Promise<ItunesTrack[]> => {
  return toTracks(await request(`${BASE}/search?term=${encodeURIComponent(query)}&entity=song&limit=12`))
})

/** Busca artistas por nombre, para elegir el bueno entre los que se llaman parecido */
export const searchArtists = memoize(async (query: string): Promise<ItunesArtist[]> => {
  const data = await request(`${BASE}/search?term=${encodeURIComponent(query)}&entity=musicArtist&limit=8`)
  return (data?.results ?? [])
    .filter((a) => a.artistId && a.artistName)
    .map((a) => ({ id: a.artistId!, name: a.artistName!, genre: a.primaryGenreName ?? '' }))
})

/** Hasta 200 canciones de un artista (solo suyas, no de otros que se llamen parecido) */
export const artistTracks = memoize(async (artistId: string): Promise<ItunesTrack[]> => {
  const data = await request(`${BASE}/lookup?id=${encodeURIComponent(artistId)}&entity=song&limit=200`)
  // La primera fila es el propio artista; las canciones vienen como "track"
  return toTracks(data, (t) => t.wrapperType === 'track')
})

async function request(url: string): Promise<ItunesResponse | null> {
  // Si iTunes nos limita (pasa tras muchas búsquedas seguidas) responde sin
  // permisos CORS; en ese caso probamos por JSONP, que no los necesita.
  return (await fetchJson<ItunesResponse>(url, 4000)) ?? (await jsonp<ItunesResponse>(url))
}

function toTracks(data: ItunesResponse | null, keep: (t: ItunesItem) => boolean = () => true): ItunesTrack[] {
  return (data?.results ?? [])
    .filter((t) => t.trackName && t.artistName && keep(t))
    .map((t) => ({
      title: t.trackName!,
      artist: t.artistName!,
      album: t.collectionName ?? '',
      // La URL trae el tamaño dentro; pedimos 300x300 en vez de 100x100
      cover: t.artworkUrl100?.replace('100x100bb', '300x300bb') ?? '',
      preview: t.previewUrl ?? '',
    }))
}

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
