import { useCallback, useState } from 'react'

const STORAGE_KEY = 'theme'

function readTheme() {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

/** The first paint is set by an inline script in index.html, so there is no flash. */
export function useTheme() {
  const [theme, setTheme] = useState(readTheme)

  const toggle = useCallback(() => {
    const next = readTheme() === 'dark' ? 'light' : 'dark'
    document.documentElement.classList.toggle('dark', next === 'dark')
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Storage can be blocked (private mode); the theme still changes for this visit.
    }
    setTheme(next)
  }, [])

  return { theme, toggle }
}
