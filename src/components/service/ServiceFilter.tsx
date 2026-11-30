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

export function ServiceFilter({ filters, onChange, onReset, categories }: ServiceFilterProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleChange = (key: keyof FilterState, value: string | undefined) => {
    onChange({ ...filters, [key]: value })
  }

  const hasActiveFilters =
    filters.categoryId ||
    filters.minPrice ||
    filters.maxPrice ||
    filters.rating ||
    (filters.sortBy && filters.sortBy !== 'latest')

  const FilterContent = () => (
    <div className="flex flex-col gap-6">
      {/* Categories */}
      <div>
        <h4 className="font-display text-sm font-bold text-slate-900 mb-3">Category</h4>
        <div className="flex flex-col gap-2">
          <label className="flex items-center gap-2 cursor-pointer group">
            <input
              type="radio"
              name="category"
              value=""
              checked={!filters.categoryId}
              onChange={() => handleChange('categoryId', undefined)}
              className="w-4 h-4 accent-indigo-600"
            />
            <span className="text-sm text-slate-600 group-hover:text-slate-900 transition-colors">
              All Categories
            </span>
          </label>
          {categories.map((cat) => (
            <label key={cat.id} className="flex items-center gap-2 cursor-pointer group">
              <input
                type="radio"
                name="category"
                value={cat.id}
                checked={filters.categoryId === String(cat.id)}
                onChange={() => handleChange('categoryId', String(cat.id))}
                className="w-4 h-4 accent-indigo-600"
              />
              <span className="text-sm text-slate-600 group-hover:text-slate-900 transition-colors flex-1 truncate">
                {cat.name}
              </span>
              {cat._count !== undefined && (
                <span className="text-xs text-slate-600 ml-auto tabular">{cat._count.services}</span>
              )}
            </label>
          ))}
        </div>
      </div>

      <hr className="border-slate-200" />

      {/* Price Range */}
      <div>
        <h4 className="font-display text-sm font-bold text-slate-900 mb-3">Price Range</h4>
        <div className="flex items-center gap-2">
          <div className="flex-1">
            <label className="text-xs text-slate-600 mb-1 block">Min</label>
            <input
              type="number"
              min={0}
              placeholder="0"
              value={filters.minPrice ?? ''}
              onChange={(e) => handleChange('minPrice', e.target.value || undefined)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600"
            />
          </div>
          <span className="text-slate-400 mt-5">–</span>
          <div className="flex-1">
            <label className="text-xs text-slate-600 mb-1 block">Max</label>
            <input
              type="number"
              min={0}
              placeholder="Any"
              value={filters.maxPrice ?? ''}
              onChange={(e) => handleChange('maxPrice', e.target.value || undefined)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600"
            />
          </div>
        </div>
      </div>

      <hr className="border-slate-200" />

      {/* Min Rating */}
      <div>
        <h4 className="font-display text-sm font-bold text-slate-900 mb-3">Minimum Rating</h4>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => {
            const selected = Number(filters.rating ?? 0) >= star
            return (
              <button
                key={star}
                type="button"
                onClick={() =>
                  handleChange(
                    'rating',
                    filters.rating === String(star) ? undefined : String(star)
                  )
                }
                className="focus:outline-none hover:scale-110 transition-transform"
                aria-label={`${star} star${star > 1 ? 's' : ''} minimum`}
              >
                <Star
                  className={cn(
                    'w-6 h-6 transition-colors',
                    selected
                      ? 'fill-amber-400 text-amber-400'
                      : 'fill-slate-200 text-slate-200 hover:fill-amber-200 hover:text-amber-200'
                  )}
                />
              </button>
            )
          })}
          {filters.rating && (
            <span className="text-xs text-slate-600 ml-1">& up</span>
          )}
        </div>
      </div>

      <hr className="border-slate-200" />

      {/* Sort By */}
      <div>
        <h4 className="font-display text-sm font-bold text-slate-900 mb-3">Sort By</h4>
        <select
          value={filters.sortBy ?? 'latest'}
          onChange={(e) => handleChange('sortBy', e.target.value)}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Clear Filters */}
      <Button
        variant="outline"
        size="sm"
        className={cn(
          'w-full mt-2',
          !hasActiveFilters && 'opacity-50 pointer-events-none'
        )}
        onClick={onReset}
        leftIcon={<X className="w-3.5 h-3.5" />}
      >
        Clear Filters
      </Button>
    </div>
  )

  return (
    <>
      {/* Mobile toggle button */}
      <div className="lg:hidden mb-3">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setMobileOpen((prev) => !prev)}
          leftIcon={<SlidersHorizontal className="w-4 h-4" />}
        >
          {mobileOpen ? 'Hide Filters' : 'Show Filters'}
          {hasActiveFilters && (
            <span className="ml-1 w-2 h-2 rounded-full bg-purple-500 inline-block" />
          )}
        </Button>
      </div>

      {/* Mobile collapsible panel */}
      <div
        className={cn(
          'lg:hidden bg-white border border-slate-200 rounded-xl p-4 mb-4 overflow-hidden transition-all duration-300',
          mobileOpen ? 'max-h-[9999px] opacity-100' : 'max-h-0 opacity-0 p-0 border-0'
        )}
      >
        {mobileOpen && <FilterContent />}
      </div>

      {/* Desktop sidebar panel */}
      <aside className="hidden lg:block bg-white border border-slate-200 rounded-xl p-5 shadow-card sticky top-4">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-indigo-600" />
            Filters
          </h3>
          {hasActiveFilters && (
            <button
              onClick={onReset}
              className="text-xs text-indigo-600 hover:underline font-medium"
            >
              Reset all
            </button>
          )}
        </div>
        <FilterContent />
      </aside>
    </>
  )
}

export default ServiceFilter
