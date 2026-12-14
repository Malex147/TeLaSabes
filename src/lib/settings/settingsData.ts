/**
 * Ajustes del jugador: qué hay, sus valores por defecto y cómo leerlos de
 * forma segura (sin Svelte ni localStorage, para poder probarlo).
 */
import type { TimerMode, VocalMode } from '../core'
import type { GuessMode } from '../guess/round'
import { GENRES, LANGUAGES, type Genre, type Language } from '../random/seeds'

export interface Settings {
  vocalMode: VocalMode
  timerMode: TimerMode
  /** Duración de la cuenta atrás, en segundos */
  countdownDuration: number
  /** "Adivina la canción": por la letra o por el sonido */
  guessMode: GuessMode
  /** Canción aleatoria: por idioma y estilo, de un artista concreto o de una lista tuya */
  randomMode: 'style' | 'artist' | 'list'
  randomLang: Language | 'any'
  randomGenre: Genre | 'any'
  /** Artista elegido para el modo 'artist' (id de iTunes y nombre) */
  randomArtist: { id: number; name: string } | null
  /** Id de la lista elegida para el modo 'list' (ver playlists/) */
  randomList: string | null
}

export const DEFAULT_SETTINGS: Settings = {
  vocalMode: 'flexible',
  timerMode: 'stopwatch',
  countdownDuration: 180,
  guessMode: 'lyrics',
  randomMode: 'style',
  randomLang: 'any',
  randomGenre: 'any',
  randomArtist: null,
  randomList: null,
}

const oneOf = <T>(value: unknown, allowed: readonly T[], fallback: T): T =>
  allowed.includes(value as T) ? (value as T) : fallback

function parseArtist(value: unknown): Settings['randomArtist'] {
  const a = value as { id?: unknown; name?: unknown } | null
  return a && Number.isInteger(a.id) && typeof a.name === 'string' && a.name
    ? { id: a.id as number, name: a.name }
    : null
}

/**
 * Lee los ajustes guardados. Cualquier valor que falte o no sea válido (p. ej.
 * de una versión antigua) se sustituye por el de por defecto.
 */
export function parseSettings(raw: string | null): Settings {
  let data: Record<string, unknown> = {}
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : {}
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) data = parsed as Record<string, unknown>
  } catch {
    // JSON roto: usamos los de por defecto
  }

  const d = DEFAULT_SETTINGS
  const duration = Number(data.countdownDuration)
  return {
    vocalMode: oneOf(data.vocalMode, ['flexible', 'omit'] as const, d.vocalMode),
    timerMode: oneOf(data.timerMode, ['stopwatch', 'countdown'] as const, d.timerMode),
    countdownDuration:
      Number.isInteger(duration) && duration >= 10 && duration <= 99 * 60 + 59 ? duration : d.countdownDuration,
    guessMode: oneOf(data.guessMode, ['lyrics', 'audio'] as const, d.guessMode),
    randomMode: oneOf(data.randomMode, ['style', 'artist', 'list'] as const, d.randomMode),
    randomList: typeof data.randomList === 'string' ? data.randomList : null,
    randomArtist: parseArtist(data.randomArtist),
    randomLang: oneOf(
      data.randomLang,
      LANGUAGES.map((l) => l.value),
      d.randomLang,
    ),
    randomGenre: oneOf(
      data.randomGenre,
      GENRES.map((g) => g.value),
      d.randomGenre,
    ),
  }
}
