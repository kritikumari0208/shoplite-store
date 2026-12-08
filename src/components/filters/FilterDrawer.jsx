import { useEffect, useRef } from 'react'
import { useModal } from '../../hooks/useModal'
import { Button } from '../Button'
import { XIcon } from '../icons'

/** Filters for mobile and tablet, in an accessible slide-in panel (see useModal). */
export function FilterDrawer({ open, onClose, resultCount, children }) {
  const panelRef = useRef(null)
  useModal(open, panelRef, onClose)

  // On a wide screen the sidebar is visible, so the drawer is closed.
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  })
  useEffect(() => {
    if (!open) return
    const desktop = window.matchMedia('(min-width: 1024px)')
    const onChange = () => desktop.matches && onCloseRef.current()
    desktop.addEventListener('change', onChange)
    return () => desktop.removeEventListener('change', onChange)
  }, [open])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div
        className="animate-fade-in absolute inset-0 bg-zinc-950/50 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="filter-drawer-title"
        tabIndex={-1}
        className="animate-slide-in absolute inset-y-0 left-0 flex w-[88%] max-w-sm flex-col bg-white shadow-2xl outline-none dark:bg-zinc-900"
      >
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
          <h2 id="filter-drawer-title" className="text-lg font-semibold">
            Filters
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close filters"
            className="flex size-9 items-center justify-center rounded-lg text-xl text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-white"
          >
            <XIcon />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>
        <div className="border-t border-zinc-200 p-4 dark:border-zinc-800">
          <Button className="w-full py-3" onClick={onClose}>
            {resultCount === null
              ? 'Show results'
              : `Show ${resultCount} result${resultCount === 1 ? '' : 's'}`}
          </Button>
        </div>
      </div>
    </div>
  )
}
