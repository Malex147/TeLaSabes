import { svelte } from '@sveltejs/vite-plugin-svelte'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Rutas relativas en el build: así funciona igual en la raíz de un dominio
  // (Netlify) que en una subcarpeta (p. ej. GitHub Pages, en /TeLaSabes/)
  base: './',
  plugins: [tailwindcss(), svelte()],
})
