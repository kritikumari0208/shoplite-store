export const API_BASE = 'https://dummyjson.com'

export class ApiError extends Error {
  status

  constructor(message, status) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }

  get isNotFound() {
    return this.status === 404
  }
}

/**
 * In-memory request cache.
 *
 * - `pending` holds the promise for every URL requested, so two components
 *   asking for the same data at the same time share one network request.
 * - `resolved` holds finished responses, so a screen that was already loaded
 *   (e.g. the listing page after pressing Back) can render instantly, without
 *   a loading flash.
 *
 * Failed requests are evicted so that "Retry" really retries.
 */
const pending = new Map()
const resolved = new Map()

export function fetchJson(path) {
  const url = `${API_BASE}${path}`
  const existing = pending.get(url)
  if (existing) return existing

  const request = fetch(url)
    .then(async (res) => {
      if (!res.ok) {
        throw new ApiError(
          res.status === 404
            ? 'We could not find what you were looking for.'
            : `The server responded with an error (${res.status}).`,
          res.status,
        )
      }
      const data = await res.json()
      resolved.set(url, data)
      return data
    })
    .catch((err) => {
      pending.delete(url)
      if (err instanceof ApiError) throw err
      throw new ApiError('Network error. Please check your connection and try again.')
    })

  pending.set(url, request)
  return request
}

/** Synchronously read an already-fetched response, if there is one. */
export function peekJson(path) {
  return resolved.get(`${API_BASE}${path}`)
}

/** Test helper. */
export function clearApiCache() {
  pending.clear()
  resolved.clear()
}
