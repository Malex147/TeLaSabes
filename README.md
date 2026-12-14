# ¿Te la sabes?

Juego para comprobar cuánto te sabes la letra de una canción. Eliges una canción, la letra aparece tapada y vas escribiendo las palabras que recuerdes, en el orden que quieras. Cada palabra que aciertas se destapa en todos los sitios donde sale.

## Cómo se juega

- **Elige canción:** búscala por título o artista, pide una al azar (por idioma y estilo, de un artista concreto o de una de tus listas), elige una de tus guardadas o pega la letra a mano.
- **Escribe palabras:** se comprueban mientras escribes, sin pulsar Enter. Si lo escrito puede ser el principio de una palabra más larga ("de" mientras "dejar" sigue tapada), espera un momento por si sigues escribiendo; Enter confirma al instante.
- **Pistas:** el botón _Pista_ destapa una palabra. Pulsar una palabra tapada enseña su inicial; pulsarla otra vez la destapa.
- **Reloj:** cronómetro o cuenta atrás, a elegir en el propio reloj.
- **Puntos:** +10 por palabra adivinada, +5 si la adivinas tras ver la inicial y −10 si la destapa una pista. Cuentan una vez por palabra, aunque se repita en la letra. Si completas la canción, terminar rápido multiplica esos puntos: ×2 al instante, ×1,5 en 5 minutos y nada a partir de 10 (si las pistas los dejan en 0 o menos, el tiempo no da nada). Se guarda tu mejor puntuación en cada canción, y la pantalla _Récords_ las reúne con las de Adivinar.
- **Expresiones vocales** ("yeah", "oh", "lalala"…): en los ajustes (⚙) puedes hacer que acepten cualquier variante o que vengan ya destapadas.
- **Mis listas:** pega las canciones de una playlist (de Spotify o de donde sea) y juega al azar solo con ellas, en los dos modos. Vale una canción por línea («Artista - Canción») o una tabla con columnas de título y artista: copiada de una hoja de cálculo o un CSV. Se puede pegar o cargar el archivo (.txt o .csv). Para sacar una playlist de Spotify, la ventana explica cómo hacerlo con el [exportador de Chosic](https://www.chosic.com/spotify-playlist-exporter/) (gratis y sin registrarse). Antes de guardarla se ve cuántas canciones ha entendido y qué líneas no. La letra se busca como siempre, y la portada y el audio en iTunes. No se lee la playlist de Spotify directamente: su API solo deja leer tus propias playlists, iniciando sesión, y limita las apps personales a 5 usuarios.
- **Adivina la canción:** por letra (sale una estrofa al azar y puedes pedir más; las que contienen el título salen al final, con él tapado) o por sonido (suena 1 s del fragmento y puedes pedir más tiempo: 1, 2, 4, 7, 11 y 16 s). Cada acierto da hasta 100 puntos (−15 por pista de más, −10 por fallo, mínimo 10) y suma a la racha, que se rompe al rendirse o saltar la canción (una respuesta equivocada solo resta puntos). Cada artista, estilo o lista, por letra y por sonido, guarda su mejor racha y sus puntos.
- **Letra con errores:** durante la partida puedes quitar líneas sobrantes (✂) o editar la letra entera (✎) sin perder lo acertado.

## Puesta en marcha

Necesitas [Node.js](https://nodejs.org) 20.19 o posterior.

```sh
npm install
npm run dev
```

Y abre http://localhost:5173.

| Script            | Qué hace                                                         |
| ----------------- | ---------------------------------------------------------------- |
| `npm run dev`     | Servidor de desarrollo con recarga al guardar                    |
| `npm run build`   | Genera la versión para publicar en `dist/`                       |
| `npm run preview` | Sirve `dist/` para probarla                                      |
| `npm run check`   | Comprueba los tipos (Svelte y TypeScript)                        |
| `npm test`        | Tests con Vitest (`npx vitest run` para una sola pasada)         |
| `npm run format`  | Formatea el código con Prettier (`format:check` solo comprueba)  |
| `npm run icons`   | Genera los iconos PNG de la app a partir de `public/favicon.svg` |

## Publicación

Está en [Netlify](https://www.netlify.com), conectada al repositorio: con cada push a `main` se publica sola. La configuración está en [`netlify.toml`](netlify.toml): antes de construir comprueba tipos y tests, y si algo falla no se publica.

Se puede instalar en el móvil como una app (PWA): en Android, Chrome ofrece "Instalar aplicación"; en iPhone, Compartir → "Añadir a pantalla de inicio". Los iconos se generan desde `public/favicon.svg` con `npm run icons`.

**Sin conexión:** un _service worker_ (con [vite-plugin-pwa](https://vite-pwa-org.netlify.app/)) guarda la app la primera vez que se abre, así que después abre sin internet: se pueden jugar las canciones guardadas y pegar letras, y un aviso explica que buscar, las canciones al azar y Adivinar necesitan conexión. Solo actúa en el build (`npm run build` y `npm run preview`), no con `npm run dev`. Cada versión nueva se descarga sola y se usa a partir de la siguiente visita.

## Tecnología

- [Svelte 5](https://svelte.dev) (runes) con TypeScript, sin SvelteKit: es una sola página.
- [Vite](https://vite.dev) para desarrollo y build.
- [Tailwind CSS 4](https://tailwindcss.com) para los estilos.
- [Vitest](https://vitest.dev) para los tests.
- Fuentes incluidas con [Fontsource](https://fontsource.org): Fraunces, Plus Jakarta Sans y JetBrains Mono.

## Estructura

```
src/
├── App.svelte          Cabecera y cambio entre pantallas
├── app.css             Colores, tema claro/oscuro y estilos comunes
└── lib/
    ├── core/           Lógica del juego, sin Svelte: limpiar y trocear letras,
    │                   comparar palabras, estado de la partida. Con tests.
    ├── services/       Búsqueda de canciones y letras en las APIs
    ├── library/        Canciones guardadas y recientes
    ├── random/         Canción aleatoria: por estilo, de un artista o de una lista
    ├── playlists/      Mis listas: leer lo pegado (líneas o tablas) y guardarlas. Con tests.
    ├── guess/          "Adivina la canción": estrofas, pistas, respuestas, puntos y récords. Con tests.
    ├── records/        Resumen de récords para la pantalla de Récords. Con tests.
    ├── router/         Una dirección por pantalla (#/adivinar…), para que funcionen atrás y adelante
    ├── settings/       Ajustes del jugador
    └── components/     Pantallas y piezas de la interfaz
```

La lógica (`core/`) no sabe nada de la interfaz: los componentes guardan la partida en un `$state` y llaman a sus funciones (`guess`, `hintNext`, `giveUp`…).

## De dónde salen las canciones

- [iTunes Search API](https://performance-partners.apple.com/search-api): títulos, artistas, portadas y fragmentos de audio de 30 s.
- [LRCLIB](https://lrclib.net): letras.
- [lyrics.ovh](https://lyricsovh.docs.apiary.io): letras, si LRCLIB no la tiene.

Si no se encuentra una letra, se puede pegar a mano (hay un acceso directo para buscarla en Genius).

## Datos guardados

Todo se guarda en el navegador (`localStorage`), no hay servidor ni cuentas:

| Clave                     | Contenido                                  |
| ------------------------- | ------------------------------------------ |
| `telasabes:saved`         | Canciones guardadas (hasta 40)             |
| `telasabes:recent`        | Últimas canciones jugadas (3)              |
| `telasabes:settings`      | Ajustes                                    |
| `telasabes:guess-records` | Puntos y rachas de Adivinar, por categoría |
| `telasabes:song-records`  | Mejor puntuación de cada canción           |
| `telasabes:playlists`     | Tus listas de canciones                    |
| `telasabes:theme`         | Tema claro u oscuro                        |

## Versión anterior

`legacy/index.html` es el juego original (antes _lyricQuest_), en un solo archivo. Se conserva como referencia y no forma parte del build.
