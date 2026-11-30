import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, Building2, X } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { useDebounce } from '@/hooks/useDebounce'
import { getAgencies, type PaginatedAgencies } from '@/api/agency.api'
import { AgencyCard } from '@/components/agency/AgencyCard'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { Pagination } from '@/components/ui/Pagination'
import type { Agency } from '@/types'

// ─── Skeleton Card ────────────────────────────────────────────────────────────

function SkeletonAgencyCard() {
  return (
    <div aria-hidden="true" className="overflow-hidden rounded-sm border border-slate-200 bg-white">
      <div className="h-24 animate-pulse motion-reduce:animate-none bg-slate-200" />
      <div className="space-y-3 px-4 pb-4 pt-10">
        <div className="h-4 w-1/2 animate-pulse motion-reduce:animate-none rounded bg-slate-200" />
        <div className="h-3 w-1/3 animate-pulse motion-reduce:animate-none rounded bg-slate-200" />
        <div className="h-3 w-2/5 animate-pulse motion-reduce:animate-none rounded bg-slate-200" />
        <div className="h-10 animate-pulse motion-reduce:animate-none rounded bg-slate-200" />
      </div>
    </div>
  )
}

// ─── Component ─────────────────────────────────────────────────────────────────

export default function Agencies() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [searchInput, setSearchInput] = useState(searchParams.get('search') ?? '')
  const [cityFilter, setCityFilter] = useState(searchParams.get('city') ?? '')
  const [verifiedOnly, setVerifiedOnly] = useState(searchParams.get('verified') === 'true')
  const [page, setPage] = useState(Number(searchParams.get('page') ?? '1'))

  const debouncedSearch = useDebounce(searchInput, 500)

  useEffect(() => {
    const params: Record<string, string> = {}
    if (debouncedSearch) params.search = debouncedSearch
    if (cityFilter) params.city = cityFilter
    if (verifiedOnly) params.verified = 'true'
    if (page > 1) params.page = String(page)
    setSearchParams(params, { replace: true })
  }, [debouncedSearch, cityFilter, verifiedOnly, page])

  useEffect(() => { setPage(1) }, [debouncedSearch, cityFilter, verifiedOnly])

  const fetchAgencies = useCallback(
    () => getAgencies({
      page,
      limit: 12,
      search: debouncedSearch || undefined,
      city: cityFilter || undefined,
      isVerified: verifiedOnly || undefined,
    }),
    [page, debouncedSearch, cityFilter, verifiedOnly]
  )

  const { data: agenciesData, loading } = useApi<PaginatedAgencies>(
    fetchAgencies,
    { immediate: true, deps: [page, debouncedSearch, cityFilter, verifiedOnly] }
  )

  const agencies: Agency[] = agenciesData?.data ?? []
  const meta = agenciesData?.meta ?? { total: 0, page: 1, limit: 12, totalPages: 1 }

  const hasFilters = !!(debouncedSearch || cityFilter || verifiedOnly)

  const handleClear = () => {
    setSearchInput('')
    setCityFilter('')
    setVerifiedOnly(false)
    setPage(1)
  }

  const field = 'w-full rounded-lg border border-slate-400 bg-white py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600'
  const chip = 'inline-flex items-center gap-1.5 rounded-sm bg-indigo-100 py-1 pl-2.5 pr-1 text-xs font-semibold text-indigo-900'
  const chipX = 'flex h-6 w-6 items-center justify-center rounded-sm hover:bg-indigo-200 pointer-coarse:h-9 pointer-coarse:w-9'

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="on-ground bg-indigo-700 pb-10 pt-28 text-white sm:pt-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="display-cond text-[clamp(3rem,9vw,5.5rem)] text-white">Agencies</h1>
          <p className="mt-3 max-w-xl text-base text-indigo-100" aria-live="polite">
            {loading ? 'Loading agencies' : `${meta.total} ${meta.total === 1 ? 'agency' : 'agencies'} on GlobeAdmit. Verified agencies carry a Verified mark.`}
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <label htmlFor="agency-search" className="sr-only">Search agencies by name</label>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-600" aria-hidden="true" />
            <input
              id="agency-search"
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search agencies by name"
              className={field + ' pl-9 pr-4'}
            />
          </div>

          <div className="sm:w-48">
            <label htmlFor="agency-city" className="sr-only">Filter by city</label>
            <input
              id="agency-city"
              type="text"
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              placeholder="City"
              className={field + ' px-4'}
            />
          </div>

          <label className="inline-flex min-h-11 flex-shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-slate-400 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-indigo-50">
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => setVerifiedOnly(e.target.checked)}
              className="h-4 w-4 accent-indigo-700"
            />
            Verified only
          </label>

          {hasFilters && (
            <Button
              variant="outline"
              size="md"
              onClick={handleClear}
              leftIcon={<X className="h-4 w-4" aria-hidden="true" />}
              className="flex-shrink-0"
            >
              Clear
            </Button>
          )}
        </div>

        {hasFilters && (
          <ul className="mb-6 flex flex-wrap gap-2" aria-label="Active filters">
            {debouncedSearch && (
              <li className={chip}>
                Search: {debouncedSearch}
                <button type="button" onClick={() => setSearchInput('')} className={chipX} aria-label="Remove search filter">
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </li>
            )}
            {cityFilter && (
              <li className={chip}>
                City: {cityFilter}
                <button type="button" onClick={() => setCityFilter('')} className={chipX} aria-label="Remove city filter">
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </li>
            )}
            {verifiedOnly && (
              <li className={chip}>
                Verified only
                <button type="button" onClick={() => setVerifiedOnly(false)} className={chipX} aria-label="Remove verified filter">
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </li>
            )}
          </ul>
        )}

        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading agencies">
            {Array.from({ length: 6 }).map((_, i) => <SkeletonAgencyCard key={i} />)}
          </div>
        ) : agencies.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {agencies.map((agency) => <AgencyCard key={agency.id} agency={agency} />)}
          </div>
        ) : (
          <EmptyState
            icon={Building2}
            title="No agencies found"
            description="Try different keywords, another city, or clear the filters."
            action={{ label: 'Clear search', onClick: handleClear }}
          />
        )}

        {!loading && <Pagination className="mt-10" currentPage={page} totalPages={meta.totalPages} onPageChange={setPage} />}
      </div>
    </div>
  )
}
