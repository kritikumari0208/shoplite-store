import { useCallback, useEffect, useRef } from 'react'

/**
 * Returns a debounced version of `callback`, plus `cancel` and `flush`.
 * Used so that typing in the search or price box does not update the URL
 * (and re-filter) on every keystroke.
 */
export function useDebouncedCallback(callback, delay) {
  const callbackRef = useRef(callback)
  const timerRef = useRef(undefined)
  const argsRef = useRef(null)

  useEffect(() => {
    callbackRef.current = callback
  })

  const cancel = useCallback(() => {
    clearTimeout(timerRef.current)
    argsRef.current = null
  }, [])

  const flush = useCallback(() => {
    clearTimeout(timerRef.current)
    if (argsRef.current) {
      const args = argsRef.current
      argsRef.current = null
      callbackRef.current(...args)
    }
  }, [])

  const debounced = useCallback(
    (...args) => {
      argsRef.current = args
      clearTimeout(timerRef.current)
      timerRef.current = setTimeout(flush, delay)
    },
    [delay, flush],
  )

  useEffect(() => cancel, [cancel])

  return { debounced, cancel, flush }
}
