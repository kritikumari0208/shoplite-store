import { Link, useLocation } from 'react-router-dom'
import { useFiltersDrawer } from '../hooks/useFiltersDrawer'
import { useTheme } from '../hooks/useTheme'
import { HeaderSearch } from './HeaderSearch'
import { CartIcon, MenuIcon, MoonIcon, SunIcon } from './icons'

const iconButton =
  'flex size-10 shrink-0 items-center justify-center rounded-lg text-xl text-slate-200 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'

/** A dark header like the one in the design mockups: menu, search and actions. */
export function Header() {
  const { theme, toggle } = useTheme()
  const { setOpen } = useFiltersDrawer()
  const { pathname } = useLocation()
  const isDark = theme === 'dark'
  const onListing = pathname === '/'

  return (
    <header className="sticky top-0 z-40 bg-slate-700 shadow-md shadow-slate-900/10 dark:border-b dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mx-auto grid max-w-7xl grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-2.5 px-4 py-2.5 sm:gap-x-6 sm:px-6 lg:px-8">
        <div className="flex items-center gap-1">
          {/* On small screens the ☰ button opens the filters, which are a sidebar on desktop. */}
          {onListing && (
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open filters"
              aria-haspopup="dialog"
              className={`${iconButton} lg:hidden`}
            >
              <MenuIcon />
            </button>
          )}
          <Link
            to="/"
            className="flex items-center gap-2 rounded-lg px-1 text-lg font-bold tracking-tight text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-white/15 text-white">
              <CartIcon />
            </span>
            <span>
              Shop<span className="text-sky-300">Lite</span>
            </span>
          </Link>
        </div>

        {/* On phones the search wraps onto its own full-width row. */}
        <div className="order-last col-span-3 sm:order-none sm:col-span-1 sm:mx-auto sm:w-full sm:max-w-xl">
          <HeaderSearch />
        </div>

        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={toggle}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            title={isDark ? 'Light theme' : 'Dark theme'}
            className={iconButton}
          >
            {isDark ? <SunIcon /> : <MoonIcon />}
          </button>
        </div>
      </div>
    </header>
  )
}
