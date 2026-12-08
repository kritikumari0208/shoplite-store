import { useCallback, useEffect, useRef, useState } from 'react'
import { ApiError } from '../api/client'

/**
 * Small data-fetching hook (no library needed).
 *
 * - `key` says what is being fetched: when it changes, the hook fetches again.
 * - `peek` returns cached data synchronously, so cached screens render with no
 *   loading flash.
 * - Responses that arrive after the key has changed are ignored (no race conditions).
 * - The result is derived from `key`, so a stale result is never shown for a new key.
 *
 * Returns { status, data, error, retry }:
 *   status: 'loading' | 'success' | 'error'
 *   data:   the response (only when status is 'success')
 *   error:  an ApiError (only when status is 'error')
 *   retry:  call it to fetch again
 */
export function useAsync(key, fetcher, peek) {
  const fetcherRef = useRef(fetcher)
  useEffect(() => {
    fetcherRef.current = fetcher
  })

  const [attempt, setAttempt] = useState(0)
  const [settled, setSettled] = useState(null)

  useEffect(() => {
    let active = true
    fetcherRef.current().then(
      (data) => {
        if (active) setSettled({ key, attempt, state: { status: 'success', data } })
      },
      (err) => {
        const error =
          err instanceof ApiError ? err : new ApiError('Something went wrong. Please try again.')
        if (active) setSettled({ key, attempt, state: { status: 'error', error } })
      },
    )
    return () => {
      active = false
    }
  }, [key, attempt])

  const retry = useCallback(() => setAttempt((a) => a + 1), [])

  let state
  if (settled && settled.key === key && settled.attempt === attempt) {
    state = settled.state
  } else {
    const cached = peek?.()
    state = cached !== undefined ? { status: 'success', data: cached } : { status: 'loading' }
  }

  return { ...state, retry }
}
