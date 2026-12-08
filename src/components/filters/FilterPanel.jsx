import { BrandFilter } from './BrandFilter'
import { CategoryFilter } from './CategoryFilter'
import { PriceFilter } from './PriceFilter'

export function FilterPanel({
  filters,
  categories,
  brandOptions,
  brandsLoading,
  priceBounds,
  onChange,
  idPrefix,
}) {
  return (
    <div>
      <CategoryFilter
        idPrefix={idPrefix}
        categories={categories}
        value={filters.category}
        // Brands differ per category, so changing the category clears the brand selection.
        onChange={(category) => onChange({ category, brands: [] })}
      />
      <PriceFilter
        idPrefix={idPrefix}
        min={filters.minPrice}
        max={filters.maxPrice}
        bounds={priceBounds}
        onChange={(minPrice, maxPrice) => onChange({ minPrice, maxPrice })}
      />
      <BrandFilter
        idPrefix={idPrefix}
        options={brandOptions}
        selected={filters.brands}
        loading={brandsLoading}
        onChange={(brands) => onChange({ brands })}
      />
    </div>
  )
}
