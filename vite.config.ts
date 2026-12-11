import { svelte } from '@sveltejs/vite-plugin-svelte'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  // Rutas relativas en el build: así funciona igual en la raíz de un dominio
  // (Netlify) que en una subcarpeta (p. ej. GitHub Pages, en /TeLaSabes/)
  base: './',
  plugins: [
    tailwindcss(),
    svelte(),
    // Service worker para que la app abra sin conexión. Solo actúa en el build
    // (npm run build / preview), no con npm run dev.
    VitePWA({
      // Cada versión nueva se instala sola; se usa a partir de la siguiente visita
      registerType: 'autoUpdate',
      // Ya tenemos nuestro propio public/manifest.webmanifest
      manifest: false,
      workbox: {
        // Se guarda toda la app al instalarla (precaché)
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,webmanifest}'],
        // Las fuentes en cirílico, griego o vietnamita solo se cargan si hacen
        // falta: no merece la pena guardarlas por adelantado
        globIgnores: ['**/*-{cyrillic,greek,vietnamese}-*.woff2'],
        runtimeCaching: [
          {
            // Portadas de iTunes: se guardan al verlas, así las canciones
            // guardadas tienen portada también sin conexión
            urlPattern: /^https:\/\/is\d+-ssl\.mzstatic\.com\//,
            handler: 'CacheFirst',
            options: {
              cacheName: 'portadas',
              expiration: { maxEntries: 300, maxAgeSeconds: 60 * 60 * 24 * 60 },
              // Las imágenes de otro dominio llegan "opacas" (status 0)
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
})
