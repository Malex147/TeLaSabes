/**
 * "Semillas" para la canción aleatoria: artistas (o artista + canción) que
 * se buscan en LRCLIB para sacar una canción al azar de los resultados.
 * Para añadir artistas, basta con ponerlos en la lista que toque.
 */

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

export const SEEDS: Record<Language, Record<Genre, string[]>> = {
  es: {
    pop: [
      'Rosalia',
      'Aitana',
      'Morat',
      'Shakira',
      'Julieta Venegas',
      'La Oreja de Van Gogh',
      'Sebastian Yatra',
      'Alejandro Sanz',
      'Natalia Lafourcade',
      'Amaral',
      'Dani Fernandez',
      'Mon Laferte',
      'Miranda',
      'Mecano',
      'Fangoria',
      'Rigoberta Bandini',
    ],
    rock: [
      'Soda Stereo',
      'Heroes del Silencio',
      'Fito y Fitipaldis',
      'Extremoduro',
      'Vetusta Morla',
      'Arde Bogota',
      'Alcala Norte',
      'Carolina Durante',
      'Cuarteto de Nos',
      'Hombres G',
      'Estopa',
      'Pereza',
      'Leiva',
      'Izal',
      'Viva Suecia',
      'Lori Meyers',
      'Los Piratas',
      'Gustavo Cerati',
      'Andres Calamaro',
      'Platero y Tu',
      'Love of Lesbian',
    ],
    urban: [
      'Bad Bunny',
      'Quevedo',
      'Rels B',
      'Duki',
      'C Tangana',
      'Rauw Alejandro',
      'Karol G',
      'Feid',
      'Mora',
      'Trueno',
      'Wos',
      'Kase O',
      'Natos y Waor',
      'SFDK',
      'Cruz Cafune',
      'Young Miko',
      'Nicki Nicole',
      'Residente',
    ],
    classics: [
      'Nino Bravo',
      'Raphael',
      'Camilo Sesto',
      'Mecano',
      'Hombres G',
      'Alaska y Dinarama',
      'Joaquin Sabina',
      'Joan Manuel Serrat',
      'Estopa',
      'Jarabe de Palo',
      'El Canto del Loco',
      'Mana',
      'Juan Luis Guerra',
      'Luis Miguel',
    ],
    electronic: ['Bomba Estereo', 'Belanova', 'Fangoria', 'La Casa Azul', 'Delaporte', 'Alizzz', 'Miranda', 'Rels B'],
  },
  en: {
    pop: [
      'Dua Lipa',
      'The Weeknd',
      'Taylor Swift',
      'Billie Eilish',
      'Bruno Mars',
      'Harry Styles',
      'Olivia Rodrigo',
      'Sabrina Carpenter',
      'Ariana Grande',
      'Lady Gaga',
      'Rihanna',
      'Adele',
      'Ed Sheeran',
      'Coldplay',
      'Charli XCX',
      'Chappell Roan',
      'Lana Del Rey',
    ],
    rock: [
      'Queen',
      'Arctic Monkeys',
      'The Strokes',
      'Nirvana',
      'Oasis',
      'Radiohead',
      'Linkin Park',
      'Green Day',
      'Red Hot Chili Peppers',
      'The Killers',
      'Muse',
      'Foo Fighters',
      'Paramore',
      'Blink 182',
      'The Cure',
      'Gorillaz',
      'Franz Ferdinand',
      'The Smiths',
      'Tame Impala',
    ],
    urban: [
      'Eminem',
      'Kendrick Lamar',
      'Drake',
      'Travis Scott',
      'Post Malone',
      'Kanye West',
      'Tyler The Creator',
      'SZA',
      '50 Cent',
      'OutKast',
      'Gorillaz',
      'Doja Cat',
    ],
    classics: [
      'Queen',
      'The Beatles',
      'ABBA',
      'Michael Jackson',
      'David Bowie',
      'Fleetwood Mac',
      'Elton John',
      'Bon Jovi',
      'Toto Africa',
      'a-ha Take On Me',
      'Tears for Fears',
      'Depeche Mode',
      'Creedence Clearwater Revival',
      'Billy Joel',
      'Madonna',
    ],
    electronic: [
      'Daft Punk',
      'Avicii',
      'Calvin Harris',
      'Depeche Mode',
      'Disclosure',
      'Justice',
      'MGMT',
      'Gorillaz',
      'New Order',
      'The Prodigy',
      'Jamiroquai',
    ],
  },
  pt: {
    pop: ['Anitta', 'Jao', 'Luisa Sonza', 'IZA', 'Lagum', 'Seu Jorge', 'Tribalistas', 'Marilia Mendonca'],
    rock: ['Legiao Urbana', 'Charlie Brown Jr', 'Skank', 'Paralamas do Sucesso', 'O Rappa', 'Capital Inicial', 'Pitty'],
    urban: ['Matue', 'Filipe Ret', 'Racionais', 'Emicida', 'Criolo', 'L7NNON', 'Pabllo Vittar'],
    classics: ['Chico Buarque', 'Caetano Veloso', 'Jorge Ben Jor', 'Tim Maia', 'Elis Regina', 'Gilberto Gil', 'Djavan'],
    electronic: ['Alok', 'Vintage Culture', 'Pabllo Vittar'],
  },
  fr_it: {
    pop: ['Stromae', 'Indila', 'Angele', 'Aya Nakamura', 'Maneskin', 'Mahmood', 'Annalisa', 'Blanco'],
    rock: ['Maneskin', 'Indochine', 'Noir Desir', 'Telephone', 'Phoenix', 'Verdena', 'Litfiba'],
    urban: ['Orelsan', 'PNL', 'Gims', 'Nekfeu', 'Sfera Ebbasta', 'Geolier', 'Lazza', 'Ghali'],
    classics: [
      'Edith Piaf',
      'Charles Aznavour',
      'Joe Dassin',
      'France Gall',
      'Lucio Battisti',
      'Raffaella Carra',
      'Toto Cutugno',
    ],
    electronic: ['Daft Punk', 'Justice', 'Air', 'Kavinsky', 'M83', 'Eiffel 65'],
  },
}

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
