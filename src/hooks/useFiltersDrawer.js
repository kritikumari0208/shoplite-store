import { createContext, useContext } from 'react'

/**
 * The mobile filter drawer can be opened from two places: the ☰ button in the
 * header (part of the layout) and the "Filters" button on the listing page.
 * Their shared state lives in this small context, provided by RootLayout.
 */
export const FiltersDrawerContext = createContext({
  open: false,
  setOpen: () => {},
})

export const useFiltersDrawer = () => useContext(FiltersDrawerContext)
