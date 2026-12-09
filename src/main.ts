import { mount } from 'svelte'
// Fuentes incluidas en el proyecto (en vez de cargarlas de Google Fonts).
// Fraunces: con el eje "opsz" (tamaño óptico) y su cursiva, que es la que más se usa.
import '@fontsource-variable/fraunces/opsz.css'
import '@fontsource-variable/fraunces/opsz-italic.css'
import '@fontsource-variable/jetbrains-mono'
import '@fontsource-variable/plus-jakarta-sans'
import './app.css'
import App from './App.svelte'

const app = mount(App, {
  target: document.getElementById('app')!,
})

export default app
