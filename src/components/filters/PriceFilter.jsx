import { useState } from 'react'
import { Button } from '../Button'
import { FilterSection, linkButtonClass } from './FilterSection'

const PRESETS = [
  { label: 'Under $25', min: null, max: 25 },
  { label: '$25 – $100', min: 25, max: 100 },
  { label: '$100 – $500', min: 100, max: 500 },
  { label: '$500+', min: 500, max: null },
]

function parsePrice(text) {
  if (text.trim() === '') return { ok: true, value: null }
  const n = Number(text)
  return Number.isFinite(n) && n >= 0 ? { ok: true, value: n } : { ok: false }
}

const toText = (n) => (n === null ? '' : String(n))

function validate(minText, maxText) {
  const min = parsePrice(minText)
  const max = parsePrice(maxText)
  if (!min.ok || !max.ok) return 'Please enter a valid, non-negative price.'
  if (min.value !== null && max.value !== null && min.value > max.value) {
    return 'Min price cannot be greater than max price.'
  }
  return null
}

/**
 * Min/Max price with an Apply button, as in the design mockup.
 *
 * Typing does not filter on its own. A price is usually typed in two boxes,
 * one digit at a time, so filtering after every pause would run on half-typed
 * values (filtering by "1" while you type "100"). The list updates the moment
 * you press Apply or Enter, or pick a preset, which meets the brief's
 * "update immediately".
 */
export function PriceFilter({ min, max, bounds, onChange, idPrefix }) {
  const [minText, setMinText] = useState(toText(min))
  const [maxText, setMaxText] = useState(toText(max))
  const [showError, setShowError] = useState(false)
  const [prev, setPrev] = useState({ min, max })

  // Follow outside changes (chip removed, "Clear all", presets).
  if (prev.min !== min || prev.max !== max) {
    setPrev({ min, max })
    setMinText(toText(min))
    setMaxText(toText(max))
    setShowError(false)
  }

  const error = validate(minText, maxText)
  const typedMin = parsePrice(minText)
  const typedMax = parsePrice(maxText)
  const isDirty = !typedMin.ok || !typedMax.ok || typedMin.value !== min || typedMax.value !== max
  const visibleError = showError ? error : null
  const errorId = `${idPrefix}-price-error`

  const apply = () => {
    if (error !== null || !typedMin.ok || !typedMax.ok) {
      setShowError(true)
      return
    }
    onChange(typedMin.value, typedMax.value)
  }

  const edit = (which, value) => {
    if (which === 'min') setMinText(value)
    else setMaxText(value)
    setShowError(false)
  }

  const inputClass = (invalid) =>
    `h-10 w-full rounded-lg border bg-white pr-2 pl-6 text-sm tabular-nums focus:ring-4 focus:outline-none dark:bg-zinc-900 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none ${
      invalid
        ? 'border-rose-500 focus:ring-rose-500/15'
        : 'border-zinc-300 focus:border-indigo-500 focus:ring-indigo-500/15 dark:border-zinc-700'
    }`

  const hasValue = min !== null || max !== null

  return (
    <FilterSection
      title="Price Range"
      id={`${idPrefix}-price-legend`}
      action={
        hasValue && (
          <button type="button" className={linkButtonClass} onClick={() => onChange(null, null)}>
            Reset
          </button>
        )
      }
    >
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          apply()
        }}
      >
        <div className="flex items-center gap-2">
          {['min', 'max'].map((which, i) => (
            <div key={which} className="contents">
              {i === 1 && (
                <span className="text-zinc-400" aria-hidden="true">
                  –
                </span>
              )}
              <div className="relative flex-1">
                <label htmlFor={`${idPrefix}-price-${which}`} className="sr-only">
                  {which === 'min' ? 'Minimum price' : 'Maximum price'}
                </label>
                <span className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-sm text-zinc-400">
                  $
                </span>
                <input
                  id={`${idPrefix}-price-${which}`}
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="any"
                  value={which === 'min' ? minText : maxText}
                  placeholder={which === 'min' ? 'Min' : 'Max'}
                  aria-invalid={visibleError !== null}
                  aria-describedby={visibleError ? errorId : undefined}
                  onChange={(e) => edit(which, e.target.value)}
                  className={inputClass(visibleError !== null)}
                />
              </div>
            </div>
          ))}
        </div>

        {visibleError && (
          <p id={errorId} role="alert" className="mt-2 text-xs text-rose-600 dark:text-rose-400">
            {visibleError}
          </p>
        )}

        <Button type="submit" disabled={!isDirty} className="mt-3 h-10 w-full">
          Apply
        </Button>
      </form>

      {bounds && (
        <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
          Prices here range from ${bounds.min} to ${bounds.max}
        </p>
      )}

      <div className="mt-3 flex flex-wrap gap-1.5">
        {PRESETS.map((p) => {
          const active = p.min === min && p.max === max
          return (
            <button
              key={p.label}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(p.min, p.max)}
              className={`rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                active
                  ? 'border-indigo-600 bg-indigo-600 text-white dark:border-indigo-500 dark:bg-indigo-500'
                  : 'border-zinc-300 text-zinc-600 hover:border-zinc-400 hover:text-zinc-900 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-zinc-500 dark:hover:text-zinc-100'
              }`}
            >
              {p.label}
            </button>
          )
        })}
      </div>
    </FilterSection>
  )
}
