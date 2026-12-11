/**
 * ¿Hay conexión? El navegador avisa cuando se pierde y cuando vuelve
 * (eventos "offline" y "online"); network.online es $state, así que lo que
 * dependa de él se actualiza solo.
 *
 * Ojo: navigator.onLine = true no garantiza internet (puede haber wifi sin
 * salida), pero false sí garantiza que no lo hay.
 */
function createNetwork() {
  let online = $state(navigator.onLine)
  window.addEventListener('online', () => (online = true))
  window.addEventListener('offline', () => (online = false))
  return {
    get online() {
      return online
    },
  }
}

export const network = createNetwork()
