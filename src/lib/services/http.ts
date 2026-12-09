/**
 * Pide un JSON y devuelve null si algo va mal (error de red, respuesta no OK,
 * JSON inválido o tarda demasiado). Así cada servicio solo tiene que
 * comprobar `if (!data)` en vez de rodear todo de try/catch.
 */
export async function fetchJson<T = unknown>(url: string, timeoutMs = 5000): Promise<T | null> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) })
    if (!res.ok) return null
    return (await res.json()) as T
  } catch {
    return null
  }
}

/**
 * Guarda en memoria el resultado de una función asíncrona por clave, para no
 * repetir la misma petición. Solo guarda resultados no vacíos.
 */
export function memoize<T>(fn: (key: string) => Promise<T[]>): (key: string) => Promise<T[]> {
  const cache = new Map<string, T[]>()
  return async (key) => {
    const hit = cache.get(key)
    if (hit) return hit
    const result = await fn(key)
    if (result.length > 0) cache.set(key, result)
    return result
  }
}
