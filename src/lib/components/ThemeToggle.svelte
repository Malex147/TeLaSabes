<!--
  Botón sol/luna. Guarda la elección en localStorage; el script del
  index.html la aplica antes de pintar la página para que no haya parpadeo.
-->
<script lang="ts">
  import SunIcon from 'phosphor-svelte/lib/SunIcon'
  import MoonIcon from 'phosphor-svelte/lib/MoonIcon'
  const STORAGE_KEY = 'telasabes:theme'

  let dark = $state(document.documentElement.classList.contains('dark'))

  function toggle() {
    dark = !dark
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem(STORAGE_KEY, dark ? 'dark' : 'light')
    // La barra de estado del móvil, del mismo color que el fondo
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#141311' : '#f4efe6')
  }
</script>

<button
  type="button"
  class="tactile-btn flex h-9 w-9 items-center justify-center bg-cream"
  title={dark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
  aria-label={dark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
  onclick={toggle}
>
  {#if dark}
    <SunIcon size={20} />
  {:else}
    <MoonIcon size={20} />
  {/if}
</button>
