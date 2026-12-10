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
  /**
   * Para distinguir a los que se llaman igual (en iTunes hay varios "Quevedo"):
   * la portada de un disco suyo y un par de canciones. iTunes no da fotos de artistas.
   */
  cover: string
  songs: string[]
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

export interface ItunesResponse {
  results?: ItunesItem[]
}

const BASE = 'https://itunes.apple.com'

/** Búsqueda libre de canciones ("bohemian rhapsody queen") */
export const searchItunes = memoize(async (query: string): Promise<ItunesTrack[]> => {
  return toTracks(await request(`${BASE}/search?term=${encodeURIComponent(query)}&entity=song&limit=12`))
})

/** Cuántas canciones de muestra enseñar de cada artista */
const SAMPLE_SONGS = 2

/** Busca artistas por nombre, para elegir el bueno entre los que se llaman parecido */
export const searchArtists = memoize(async (query: string): Promise<ItunesArtist[]> => {
  const data = await request(`${BASE}/search?term=${encodeURIComponent(query)}&entity=musicArtist&limit=8`)
  const artists = (data?.results ?? [])
    .filter((a) => a.artistId && a.artistName)
    .map((a) => ({ id: a.artistId!, name: a.artistName!, genre: a.primaryGenreName ?? '', cover: '', songs: [] }))
  if (artists.length === 0) return artists

  // Una sola consulta para todos: lookup admite varios ids separados por comas,
  // y `limit` cuenta por artista. Si falla, se enseñan sin portada ni canciones.
  const ids = artists.map((a) => a.id).join(',')
  return addSamples(artists, await request(`${BASE}/lookup?id=${ids}&entity=song&limit=${SAMPLE_SONGS}`))
})

/**
 * Reparte las canciones de un lookup de varios artistas. Vienen en orden: la
 * fila del artista y después sus canciones. (El artistId de cada canción no
 * sirve: en una colaboración es el de la pareja, p. ej. "Bizarrap & Quevedo").
 */
export function addSamples(artists: ItunesArtist[], data: ItunesResponse | null): ItunesArtist[] {
  const byId = new Map(artists.map((a) => [a.id, { ...a, songs: [...a.songs] }]))
  let current: ItunesArtist | undefined
  for (const item of data?.results ?? []) {
    if (item.wrapperType === 'artist') current = byId.get(item.artistId!)
    else if (current && item.wrapperType === 'track' && item.trackName) {
      current.cover ||= item.artworkUrl100 ?? ''
      current.songs.push(item.trackName)
    }
  }
  return artists.map((a) => byId.get(a.id)!)
}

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
