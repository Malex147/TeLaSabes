/**
 * lyrics.ovh: respaldo cuando LRCLIB no tiene la letra. https://lyricsovh.docs.apiary.io
 */
import { fetchJson } from './http'

export async function findLyricsOvh(title: string, artist: string): Promise<string | null> {
  const url = `https://api.lyrics.ovh/v1/${encodeURIComponent(artist)}/${encodeURIComponent(title)}`
  const data = await fetchJson<{ lyrics?: string }>(url, 5000)
  const lyrics = data?.lyrics?.replace(/^Paroles de la chanson.*?\r?\n/i, '').trim()
  return lyrics && lyrics.length > 40 ? lyrics : null
}
