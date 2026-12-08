import { useMemo, useState } from 'react'
import { Outlet, ScrollRestoration } from 'react-router-dom'
import { FiltersDrawerContext } from '../hooks/useFiltersDrawer'
import { Header } from './Header'

export function RootLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const drawer = useMemo(() => ({ open: drawerOpen, setOpen: setDrawerOpen }), [drawerOpen])

  return (
    <FiltersDrawerContext.Provider value={drawer}>
      <div className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only z-50 rounded-lg bg-indigo-600 px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <Header />
        <main id="main" className="flex-1">
          <Outlet />
        </main>
        <footer className="border-t border-zinc-200 py-6 text-center text-xs text-zinc-500 dark:border-zinc-800">
          Data from{' '}
          <a
            href="https://dummyjson.com"
            target="_blank"
            rel="noreferrer"
            className="underline hover:text-zinc-800 dark:hover:text-zinc-300"
          >
            DummyJSON
          </a>{' '}
          · Built with React &amp; Tailwind CSS
        </footer>
        {/* Brings back the listing page's scroll position on Back; new pages start at the top. */}
        <ScrollRestoration />
      </div>
    </FiltersDrawerContext.Provider>
  )
}
