<!--
  Botón sol/luna. Guarda la elección en localStorage; el script del
  index.html la aplica antes de pintar la página para que no haya parpadeo.
-->
<script lang="ts">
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
    <!-- Sol -->
    <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
      <circle cx="12" cy="12" r="4" fill="currentColor" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  {:else}
    <!-- Luna -->
    <svg viewBox="0 0 24 24" class="h-5 w-5" fill="currentColor">
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
  {/if}
</button>
