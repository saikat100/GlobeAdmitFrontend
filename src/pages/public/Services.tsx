import { useState, useEffect, useCallback, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight, LayoutGrid } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { useDebounce } from '@/hooks/useDebounce'
import { getServices } from '@/api/service.api'
import { getCategories } from '@/api/category.api'
import { ServiceCard } from '@/components/service/ServiceCard'
import { ServiceFilter } from '@/components/service/ServiceFilter'
import { Button } from '@/components/ui/Button'
import type { Service, ServiceCategory } from '@/types'

// ─── Skeleton Card ────────────────────────────────────────────────────────────

function SkeletonCard() {
  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden animate-pulse">
      <div className="aspect-video w-full bg-slate-200" />
      <div className="p-4 flex flex-col gap-3">
        <div className="h-4 bg-slate-200 rounded w-3/4" />
        <div className="h-3 bg-slate-200 rounded w-1/2" />
        <div className="h-3 bg-slate-200 rounded w-1/3" />
        <div className="flex justify-between items-center pt-1">
          <div className="h-5 bg-slate-200 rounded w-20" />
          <div className="h-8 bg-slate-200 rounded w-20" />
        </div>
      </div>
    </div>
  )
}

// ─── Empty State ──────────────────────────────────────────────────────────────

function EmptyState({ onClear }: { onClear: () => void }) {
  return (
    <div className="col-span-full flex flex-col items-center justify-center py-24 text-center">
      <div className="w-20 h-20 rounded-2xl bg-slate-100 flex items-center justify-center mb-5">
        <LayoutGrid className="w-9 h-9 text-slate-300" />
      </div>
      <h3 className="text-lg font-semibold text-slate-800 mb-2">No services found</h3>
      <p className="text-slate-500 text-sm mb-6 max-w-xs">
        We couldn't find any services matching your criteria. Try adjusting your filters.
      </p>
      <Button variant="outline" onClick={onClear}>
        Clear Filters
      </Button>
    </div>
  )
}

// ─── Pagination ────────────────────────────────────────────────────────────────

function Pagination({
  page,
  totalPages,
  onPage,
}: {
  page: number
  totalPages: number
  onPage: (p: number) => void
}) {
  if (totalPages <= 1) return null

  const pages: (number | '...')[] = []
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i)
  } else {
    pages.push(1)
    if (page > 3) pages.push('...')
    for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) pages.push(i)
    if (page < totalPages - 2) pages.push('...')
    pages.push(totalPages)
  }

  return (
    <div className="flex items-center justify-center gap-1.5 mt-10">
      <button
        onClick={() => onPage(page - 1)}
        disabled={page === 1}
        className="w-9 h-9 rounded-lg flex items-center justify-center border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        aria-label="Previous page"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      {pages.map((p, i) =>
        p === '...' ? (
          <span key={`ellipsis-${i}`} className="w-9 h-9 flex items-center justify-center text-slate-400 text-sm">
            …
          </span>
        ) : (
          <button
            key={p}
            onClick={() => onPage(p as number)}
            className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
              p === page
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {p}
          </button>
        )
      )}
      <button
        onClick={() => onPage(page + 1)}
        disabled={page === totalPages}
        className="w-9 h-9 rounded-lg flex items-center justify-center border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        aria-label="Next page"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  )
}

// ─── Sort Options ─────────────────────────────────────────────────────────────

// Maps the UI's combined sort choice to the API's separate sortBy/sortOrder params.
const SORT_API_MAP: Record<string, { sortBy?: string; sortOrder?: string }> = {
  latest: {},
  price_asc: { sortBy: 'price', sortOrder: 'asc' },
  price_desc: { sortBy: 'price', sortOrder: 'desc' },
  rating: { sortBy: 'rating', sortOrder: 'desc' },
}

const SORT_OPTIONS = [
  { value: 'latest', label: 'Latest' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Highest Rated' },
]

// ─── Component ─────────────────────────────────────────────────────────────────

interface FilterState {
  categoryId?: string
  minPrice?: string
  maxPrice?: string
  rating?: string
  sortBy?: string
}

function filtersFromParams(params: URLSearchParams): FilterState {
  return {
    categoryId: params.get('categoryId') ?? undefined,
    minPrice: params.get('minPrice') ?? undefined,
    maxPrice: params.get('maxPrice') ?? undefined,
    rating: params.get('rating') ?? undefined,
    sortBy: params.get('sortBy') ?? 'latest',
  }
}

export default function Services() {
  const [searchParams, setSearchParams] = useSearchParams()

  const [filters, setFilters] = useState<FilterState>(() => filtersFromParams(searchParams))
  const [searchInput, setSearchInput] = useState(searchParams.get('search') ?? '')
  const [page, setPage] = useState(Number(searchParams.get('page') ?? '1'))

  const debouncedSearch = useDebounce(searchInput, 500)

  // Tracks the query string our own "write" effect last produced, so the
  // "sync" effect below can tell its own writes apart from external
  // navigation (e.g. clicking a category link while already on this page).
  const lastWrittenSearch = useRef<string | null>(null)

  // Sync URL when filters/search/page change
  useEffect(() => {
    const params: Record<string, string> = {}
    if (debouncedSearch) params.search = debouncedSearch
    if (filters.categoryId) params.categoryId = filters.categoryId
    if (filters.minPrice) params.minPrice = filters.minPrice
    if (filters.maxPrice) params.maxPrice = filters.maxPrice
    if (filters.rating) params.rating = filters.rating
    if (filters.sortBy && filters.sortBy !== 'latest') params.sortBy = filters.sortBy
    if (page > 1) params.page = String(page)
    lastWrittenSearch.current = new URLSearchParams(params).toString()
    setSearchParams(params, { replace: true })
  }, [debouncedSearch, filters, page])

  // Re-sync local state when the URL changes from outside this component
  // (e.g. navigating here again via a Link while already on /services),
  // since React Router doesn't remount the component for a query-only change.
  useEffect(() => {
    if (searchParams.toString() === lastWrittenSearch.current) return
    setFilters(filtersFromParams(searchParams))
    setSearchInput(searchParams.get('search') ?? '')
    setPage(Number(searchParams.get('page') ?? '1'))
  }, [searchParams])

  // Reset page when filters/search change
  useEffect(() => {
    setPage(1)
  }, [debouncedSearch, filters])

  const queryParams = {
    page,
    limit: 12,
    search: debouncedSearch || undefined,
    categoryId: filters.categoryId,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
    rating: filters.rating,
    ...(SORT_API_MAP[filters.sortBy ?? 'latest'] ?? {}),
  }

  const fetchServices = useCallback(
    () => getServices(queryParams),
    [page, debouncedSearch, JSON.stringify(filters)]
  )

  const { data: servicesData, loading: servicesLoading } = useApi<{ data: Service[]; meta: any }>(
    fetchServices,
    { immediate: true, deps: [page, debouncedSearch, JSON.stringify(filters)] }
  )

  const { data: categoriesData } = useApi<ServiceCategory[]>(getCategories, { immediate: true })

  const services: Service[] = servicesData?.data ?? []
  const meta = servicesData?.meta ?? { total: 0, page: 1, limit: 12, totalPages: 1 }
  const categories: ServiceCategory[] = Array.isArray(categoriesData) ? categoriesData : []

  const handleFiltersChange = (next: FilterState) => setFilters(next)
  const handleReset = () => {
    setFilters({ sortBy: 'latest' })
    setSearchInput('')
    setPage(1)
  }

  return (
    <div className="min-h-screen bg-slate-50 pt-20">
      {/* Page Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mb-1">All Services</h1>
          <p className="text-slate-500">
            {servicesLoading ? 'Loading...' : `${meta.total} services available`}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-7">
          {/* Sidebar Filter */}
          <div className="w-64 flex-shrink-0">
            <ServiceFilter
              filters={filters}
              categories={categories}
              onChange={handleFiltersChange}
              onReset={handleReset}
            />
          </div>

          {/* Main content */}
          <div className="flex-1 min-w-0">
            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-6">
              {/* Search */}
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search services..."
                  className="w-full pl-9 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>

              {/* Sort */}
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <select
                  value={filters.sortBy ?? 'latest'}
                  onChange={(e) => setFilters((f) => ({ ...f, sortBy: e.target.value }))}
                  className="border border-slate-200 rounded-xl px-3 py-2.5 text-sm bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {servicesLoading ? (
                Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
              ) : services.length > 0 ? (
                services.map((s) => <ServiceCard key={s.id} service={s} />)
              ) : (
                <EmptyState onClear={handleReset} />
              )}
            </div>

            {/* Pagination */}
            {!servicesLoading && (
              <Pagination page={page} totalPages={meta.totalPages} onPage={setPage} />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
