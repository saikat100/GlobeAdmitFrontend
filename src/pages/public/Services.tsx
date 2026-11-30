import { useState, useEffect, useCallback, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, ArrowUpDown, SearchX } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { useDebounce } from '@/hooks/useDebounce'
import { getServices } from '@/api/service.api'
import { getCategories } from '@/api/category.api'
import { ServiceCard } from '@/components/service/ServiceCard'
import { ServiceFilter } from '@/components/service/ServiceFilter'
import { EmptyState } from '@/components/ui/EmptyState'
import { Pagination } from '@/components/ui/Pagination'
import type { Service, ServiceCategory } from '@/types'

// ─── Skeleton Card ────────────────────────────────────────────────────────────

function SkeletonCard() {
  return (
    <div aria-hidden="true" className="overflow-hidden rounded-sm border border-slate-200 bg-white">
      <div className="aspect-[16/10] w-full animate-pulse motion-reduce:animate-none bg-slate-200" />
      <div className="flex flex-col gap-3 p-4">
        <div className="h-3 w-1/3 animate-pulse motion-reduce:animate-none rounded bg-slate-200" />
        <div className="h-4 w-3/4 animate-pulse motion-reduce:animate-none rounded bg-slate-200" />
        <div className="h-3 w-1/2 animate-pulse motion-reduce:animate-none rounded bg-slate-200" />
        <div className="mt-3 flex items-center justify-between border-t-2 border-dashed border-slate-200 pt-3">
          <div className="h-5 w-24 animate-pulse motion-reduce:animate-none rounded bg-slate-200" />
          <div className="h-8 w-20 animate-pulse motion-reduce:animate-none rounded bg-slate-200" />
        </div>
      </div>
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
    <div className="min-h-screen bg-slate-50">
      {/* Page header: cobalt ground */}
      <div className="on-ground bg-indigo-700 pb-10 pt-28 text-white sm:pt-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="display-cond text-[clamp(3rem,9vw,5.5rem)] text-white">All services</h1>
          <p className="mt-3 text-base text-indigo-100" aria-live="polite">
            {servicesLoading ? 'Loading services' : `${meta.total} ${meta.total === 1 ? 'service' : 'services'} from verified agencies`}
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-8">
          <ServiceFilter
            filters={filters}
            categories={categories}
            onChange={handleFiltersChange}
            onReset={handleReset}
          />

          <div className="min-w-0">
            {/* Toolbar */}
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <label htmlFor="service-search" className="sr-only">Search services</label>
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-600" aria-hidden="true" />
                <input
                  id="service-search"
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search by service or keyword"
                  className="w-full rounded-lg border border-slate-400 bg-white py-2.5 pl-9 pr-4 text-sm text-slate-900 placeholder:text-slate-500 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>

              <div className="relative">
                <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-600" aria-hidden="true" />
                <label htmlFor="service-sort" className="sr-only">Sort services</label>
                <select
                  id="service-sort"
                  value={filters.sortBy ?? 'latest'}
                  onChange={(e) => setFilters((f) => ({ ...f, sortBy: e.target.value }))}
                  className="w-full rounded-lg border border-slate-400 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600 sm:w-auto"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {servicesLoading ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3" role="status" aria-label="Loading services">
                {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
              </div>
            ) : services.length > 0 ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {services.map((s) => <ServiceCard key={s.id} service={s} />)}
              </div>
            ) : (
              <EmptyState
                icon={SearchX}
                title="No services match these filters"
                description="Try a wider price range, another category, or clear the filters to see everything."
                action={{ label: 'Clear filters', onClick: handleReset }}
              />
            )}

            {!servicesLoading && (
              <Pagination
                className="mt-10"
                currentPage={page}
                totalPages={meta.totalPages}
                onPageChange={setPage}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
