/**
 * "Semillas" para la canción aleatoria: artistas (o artista + canción) que
 * se buscan en LRCLIB para sacar una canción al azar de los resultados.
 * Para añadir artistas, basta con ponerlos en la lista que toque de seeds.json.
 */

import seedsData from './seeds.json'

export const LANGUAGES = [
  { value: 'any', label: 'Cualquier idioma' },
  { value: 'es', label: 'Español' },
  { value: 'en', label: 'Inglés' },
  { value: 'pt', label: 'Portugués' },
  { value: 'fr_it', label: 'Francés e italiano' },
] as const

export const GENRES = [
  { value: 'any', label: 'Cualquier estilo' },
  { value: 'pop', label: 'Pop' },
  { value: 'rock', label: 'Rock e indie' },
  { value: 'urban', label: 'Urbano, rap y reggaetón' },
  { value: 'classics', label: 'Clásicos (70s – 2000s)' },
  { value: 'electronic', label: 'Electrónica y dance' },
] as const

export type Language = Exclude<(typeof LANGUAGES)[number]['value'], 'any'>
export type Genre = Exclude<(typeof GENRES)[number]['value'], 'any'>

// Las listas están en seeds.json: son datos, y así se pueden editar sin tocar código.
// La anotación de tipo hace que TypeScript compruebe que el JSON tiene todos los idiomas y estilos.
export const SEEDS: Record<Language, Record<Genre, string[]>> = seedsData

/**
 * Elige `count` semillas al azar del idioma y estilo pedidos ('any' = todos).
 * `random` se puede cambiar en los tests para que el resultado sea fijo.
 */
export function pickSeeds(
  lang: Language | 'any',
  genre: Genre | 'any',
  count: number,
  random: () => number = Math.random,
): string[] {
  const langs = lang === 'any' ? (Object.keys(SEEDS) as Language[]) : [lang]
  const pool = langs.flatMap((l) => {
    const genres = genre === 'any' ? (Object.keys(SEEDS[l]) as Genre[]) : [genre]
    return genres.flatMap((g) => SEEDS[l][g])
  })

  // Barajar (algoritmo de Fisher-Yates) y quedarnos con las primeras, sin repetir
  const unique = [...new Set(pool)]
  for (let i = unique.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[unique[i], unique[j]] = [unique[j], unique[i]]
  }
  return unique.slice(0, count)
}
