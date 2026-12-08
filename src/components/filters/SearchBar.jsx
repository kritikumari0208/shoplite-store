import { useState } from 'react'
import { useDebouncedCallback } from '../../hooks/useDebouncedCallback'
import { SearchIcon, XIcon } from '../icons'

/**
 * The input keeps its own text so typing stays instant. The URL is updated
 * 300ms after you stop typing (debounce), or right away on Enter.
 */
export function SearchBar({ value, onChange, live = true }) {
  const [text, setText] = useState(value)
  const [prevValue, setPrevValue] = useState(value)
  const { debounced, cancel } = useDebouncedCallback(onChange, 300)

  // Follow outside changes (e.g. "Clear all"). This is React's pattern for
  // adjusting state when a prop changes, so no effect is needed.
  if (value !== prevValue) {
    setPrevValue(value)
    if (text.trim() !== value) setText(value)
  }

  return (
    <form
      role="search"
      className="relative w-full"
      onSubmit={(e) => {
        e.preventDefault()
        cancel()
        onChange(text.trim())
      }}
    >
      <label htmlFor="product-search" className="sr-only">
        Search products
      </label>
      <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-lg text-zinc-400" />
      <input
        id="product-search"
        type="search"
        value={text}
        placeholder="Search products..."
        autoComplete="off"
        enterKeyHint="search"
        onChange={(e) => {
          setText(e.target.value)
          if (live) debounced(e.target.value.trim())
        }}
        className="h-10 w-full rounded-lg border border-transparent bg-white pr-10 pl-10 text-sm text-zinc-900 shadow-sm placeholder:text-zinc-500 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-400/30 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder:text-zinc-400 [&::-webkit-search-cancel-button]:hidden"
      />
      {text && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            cancel()
            setText('')
            if (live || value) onChange('')
          }}
          className="absolute top-1/2 right-2 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-700 dark:hover:text-zinc-200"
        >
          <XIcon />
        </button>
      )}
    </form>
  )
}
