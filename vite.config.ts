import { svelte } from '@sveltejs/vite-plugin-svelte'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Rutas relativas en el build: así funciona tanto en la raíz de un dominio
  // como en una subcarpeta (GitHub Pages la publica en /TeLaSabes/)
  base: './',
  plugins: [tailwindcss(), svelte()],
})
