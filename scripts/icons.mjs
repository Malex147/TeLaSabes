/**
 * Genera los iconos PNG de la app a partir de public/favicon.svg.
 * Uso: npm run icons (solo hace falta si cambia el icono).
 *
 * - icon-192/512: el vinilo sin fondo (Android, escritorio).
 * - maskable-512: con fondo y margen; Android lo recorta en círculo,
 *   cuadrado o "squircle" según el móvil, y el vinilo debe quedar dentro.
 * - apple-touch-icon (180): iPhone no admite transparencia, así que con fondo.
 */
import { mkdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const BACKGROUND = '#ff4f18' // el naranja de la app

const favicon = await readFile(new URL('../public/favicon.svg', import.meta.url), 'utf8')
// Lo de dentro del <svg>: los círculos del vinilo, en un lienzo de 32x32
const vinyl = favicon.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')

/** El vinilo centrado y escalado (1 = como en el favicon), con fondo opcional */
function svg({ scale = 1, background = null }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    ${background ? `<rect width="32" height="32" fill="${background}"/>` : ''}
    <g transform="translate(16 16) scale(${scale}) translate(-16 -16)">${vinyl}</g>
  </svg>`
}

const icons = [
  { file: 'icon-192.png', size: 192, svg: svg({}) },
  { file: 'icon-512.png', size: 512, svg: svg({}) },
  // La zona segura de un icono maskable es un círculo del 80 %: el vinilo ocupa el 75 %
  { file: 'maskable-512.png', size: 512, svg: svg({ scale: 0.8, background: BACKGROUND }) },
  { file: 'apple-touch-icon.png', size: 180, svg: svg({ scale: 0.85, background: BACKGROUND }) },
]

const outDir = new URL('../public/icons/', import.meta.url)
await mkdir(outDir, { recursive: true })

for (const icon of icons) {
  await sharp(Buffer.from(icon.svg), { density: (72 * icon.size) / 32 })
    .resize(icon.size, icon.size)
    .png()
    .toFile(fileURLToPath(new URL(icon.file, outDir)))
  console.log(`✓ public/icons/${icon.file}`)
}
