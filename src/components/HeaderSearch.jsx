import { useLocation, useNavigate } from 'react-router-dom'
import { useProductFilters } from '../hooks/useProductFilters'
import { SearchBar } from './filters/SearchBar'

/**
 * Search in the header, as in the design mockups.
 * - On the listing page it searches as you type (debounced) and keeps the other filters.
 * - On any other page, pressing Enter opens the listing with that search.
 */
export function HeaderSearch() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { filters, setFilters } = useProductFilters()
  const onListing = pathname === '/'

  if (onListing) {
    return <SearchBar value={filters.q} onChange={(q) => setFilters({ q })} />
  }

  return (
    <SearchBar
      key={pathname}
      value=""
      live={false}
      onChange={(q) => {
        if (q) navigate(`/?q=${encodeURIComponent(q)}`)
      }}
    />
  )
}
