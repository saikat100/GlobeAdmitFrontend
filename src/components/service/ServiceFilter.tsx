import { useState } from 'react'
import { Star, SlidersHorizontal, X } from 'lucide-react'
import type { ServiceCategory } from '@/types'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'

interface FilterState {
  categoryId?: string
  minPrice?: string
  maxPrice?: string
  rating?: string
  sortBy?: string
}

interface ServiceFilterProps {
  filters: FilterState
  onChange: (filters: FilterState) => void
  onReset: () => void
  categories: ServiceCategory[]
}

const SORT_OPTIONS = [
  { value: 'latest', label: 'Latest' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Highest Rated' },
]

const fieldCls =
  'w-full rounded-lg border border-slate-400 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600'

const groupTitle = 'mb-3 font-display text-sm font-extrabold uppercase tracking-wide text-slate-950'

export function ServiceFilter({ filters, onChange, onReset, categories }: ServiceFilterProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleChange = (key: keyof FilterState, value: string | undefined) => {
    onChange({ ...filters, [key]: value })
  }

  const hasActiveFilters = Boolean(
    filters.categoryId ||
      filters.minPrice ||
      filters.maxPrice ||
      filters.rating ||
      (filters.sortBy && filters.sortBy !== 'latest')
  )

  const radioRow = 'group flex min-h-11 cursor-pointer items-center gap-2.5 lg:min-h-8'

  // A plain element (not an inner component) so inputs keep focus while typing.
  const filterContent = (
    <div className="flex flex-col gap-6">
      <fieldset>
        <legend className={groupTitle}>Category</legend>
        <div className="flex flex-col">
          <label className={radioRow}>
            <input
              type="radio"
              name="category"
              value=""
              checked={!filters.categoryId}
              onChange={() => handleChange('categoryId', undefined)}
              className="h-4 w-4 accent-indigo-700"
            />
            <span className="text-sm text-slate-800">All categories</span>
          </label>
          {categories.map((cat) => (
            <label key={cat.id} className={radioRow}>
              <input
                type="radio"
                name="category"
                value={cat.id}
                checked={filters.categoryId === String(cat.id)}
                onChange={() => handleChange('categoryId', String(cat.id))}
                className="h-4 w-4 accent-indigo-700"
              />
              <span className="flex-1 truncate text-sm text-slate-800">{cat.name}</span>
              {cat._count !== undefined && (
                <span className="font-code ml-auto text-xs text-slate-600">{cat._count.services}</span>
              )}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="tag-perf" aria-hidden="true" />

      <fieldset>
        <legend className={groupTitle}>Price range</legend>
        <div className="flex items-end gap-2">
          <div className="flex-1">
            <label htmlFor="filter-min-price" className="mb-1 block text-xs font-semibold text-slate-700">
              Lowest price
            </label>
            <input
              id="filter-min-price"
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="Any"
              value={filters.minPrice ?? ''}
              onChange={(e) => handleChange('minPrice', e.target.value || undefined)}
              className={fieldCls}
            />
          </div>
          <span className="pb-2.5 text-slate-600" aria-hidden="true">to</span>
          <div className="flex-1">
            <label htmlFor="filter-max-price" className="mb-1 block text-xs font-semibold text-slate-700">
              Highest price
            </label>
            <input
              id="filter-max-price"
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="Any"
              value={filters.maxPrice ?? ''}
              onChange={(e) => handleChange('maxPrice', e.target.value || undefined)}
              className={fieldCls}
            />
          </div>
        </div>
        <p className="mt-2 text-xs text-slate-600">Amounts are in each service's own currency.</p>
      </fieldset>

      <div className="tag-perf" aria-hidden="true" />

      <fieldset>
        <legend className={groupTitle}>Minimum rating</legend>
        <div className="flex items-center gap-0.5">
          {[1, 2, 3, 4, 5].map((star) => {
            const selected = Number(filters.rating ?? 0) >= star
            const isCurrent = filters.rating === String(star)
            return (
              <button
                key={star}
                type="button"
                aria-pressed={isCurrent}
                onClick={() => handleChange('rating', isCurrent ? undefined : String(star))}
                className="flex h-11 w-9 items-center justify-center rounded-md hover:bg-indigo-50 lg:h-9 lg:w-8"
                aria-label={`${star} star${star > 1 ? 's' : ''} and up`}
              >
                <Star
                  className={cn(
                    'h-6 w-6',
                    selected ? 'fill-purple-500 text-purple-600' : 'fill-slate-100 text-slate-400'
                  )}
                  aria-hidden="true"
                />
              </button>
            )
          })}
          {filters.rating && <span className="ml-1 text-xs text-slate-700">{filters.rating} and up</span>}
        </div>
      </fieldset>

      <div className="tag-perf" aria-hidden="true" />

      <div>
        <label htmlFor="filter-sort" className={cn(groupTitle, 'block')}>
          Sort by
        </label>
        <select
          id="filter-sort"
          value={filters.sortBy ?? 'latest'}
          onChange={(e) => handleChange('sortBy', e.target.value)}
          className={fieldCls}
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <Button
        variant="outline"
        size="sm"
        className="w-full"
        onClick={onReset}
        disabled={!hasActiveFilters}
        leftIcon={<X className="h-3.5 w-3.5" aria-hidden="true" />}
      >
        Clear filters
      </Button>
    </div>
  )

  return (
    <>
      {/* Mobile: toggle + collapsible panel */}
      <div className="mb-4 lg:hidden">
        <Button
          variant="outline"
          size="md"
          className="w-full"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-filters"
          leftIcon={<SlidersHorizontal className="h-4 w-4" aria-hidden="true" />}
        >
          {mobileOpen ? 'Hide filters' : 'Show filters'}
          {hasActiveFilters && (
            <span className="ml-1 inline-block h-2 w-2 rounded-full bg-purple-500" aria-label="filters active" />
          )}
        </Button>
        {mobileOpen && (
          <div id="mobile-filters" className="mt-3 rounded-xl border border-slate-200 bg-white p-4">
            {filterContent}
          </div>
        )}
      </div>

      {/* Desktop: sticky filter slip */}
      <aside
        aria-label="Filters"
        className="sticky top-24 hidden rounded-xl border border-slate-200 bg-white p-5 shadow-card lg:block"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-slate-950">
            <SlidersHorizontal className="h-4 w-4 text-indigo-700" aria-hidden="true" />
            Filters
          </h2>
          {hasActiveFilters && (
            <button type="button" onClick={onReset} className="touch-auto text-xs font-semibold text-indigo-700 underline underline-offset-2">
              Reset all
            </button>
          )}
        </div>
        {filterContent}
      </aside>
    </>
  )
}

export default ServiceFilter
