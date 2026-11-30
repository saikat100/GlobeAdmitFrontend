import { useState, useEffect } from 'react'
import {
  Search,
  Building2,
  BadgeCheck,
  X as XIcon,
  Star,
} from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { useDebounce } from '@/hooks/useDebounce'
import { usePagination } from '@/hooks/usePagination'
import { PageHeader } from '@/components/admin/PageHeader'
import { Card, CardBody } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { Input } from '@/components/ui/Input'
import { getAdminAgencies, toggleAgencyVerification } from '@/api/admin.api'
import { formatDate } from '@/lib/utils'
import type { Agency } from '@/types'
import { SafeImage } from '@/components/brand/Placeholders'

// ─── Component ─────────────────────────────────────────────────────────────────

export default function AdminAgencies() {
  const [search, setSearch] = useState('')
  const [verifiedFilter, setVerifiedFilter] = useState<string>('ALL')
  const [actionLoading, setActionLoading] = useState<number | null>(null)

  const debouncedSearch = useDebounce(search, 400)
  const pagination = usePagination(10)

  const { data, loading, execute: reload } = useApi<{
    data: Agency[]
    meta: { total: number; page: number; limit: number; totalPages: number }
  }>(
    () =>
      getAdminAgencies({
        page: pagination.page,
        limit: pagination.limit,
        search: debouncedSearch || undefined,
        isVerified:
          verifiedFilter === 'Verified'
            ? true
            : verifiedFilter === 'Pending'
            ? false
            : undefined,
      }),
    { immediate: true, deps: [pagination.page, debouncedSearch, verifiedFilter] }
  )

  useEffect(() => {
    if (data?.meta?.total !== undefined) {
      pagination.setTotal(data.meta.total)
    }
  }, [data?.meta?.total])

  useEffect(() => {
    pagination.reset()
  }, [debouncedSearch, verifiedFilter])

  const agencies: Agency[] = data?.data ?? []

  const handleToggleVerify = async (agency: Agency) => {
    setActionLoading(agency.id)
    try {
      await toggleAgencyVerification(agency.id)
      reload()
    } finally {
      setActionLoading(null)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Agencies" description="Manage and verify all registered agencies" />

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 min-w-0">
          <Input
            aria-label="Search agencies"
            placeholder="Search agencies…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search className="w-4 h-4" />}
          />
        </div>

        <select
          aria-label="Filter by verification"
          value={verifiedFilter}
          onChange={(e) => setVerifiedFilter(e.target.value)}
          className="h-10 min-w-[150px] rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600"
        >
          <option value="ALL">All agencies</option>
          <option value="Verified">Verified</option>
          <option value="Pending">Pending verification</option>
        </select>
      </div>

      {/* Table */}
      <Card>
        <CardBody className="p-0">
          {loading ? (
            <div className="divide-y divide-slate-100">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-4 animate-pulse motion-reduce:animate-none">
                  <div className="w-10 h-10 rounded-lg bg-slate-200 flex-shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3.5 bg-slate-200 rounded w-1/3" />
                    <div className="h-3 bg-slate-100 rounded w-1/4" />
                  </div>
                  <div className="h-6 w-20 bg-slate-100 rounded-full" />
                </div>
              ))}
            </div>
          ) : agencies.length === 0 ? (
            <EmptyState icon={Building2} title="No agencies found" description="Adjust the search or verification filter." />
          ) : (
            <div className="overflow-x-auto" role="region" aria-label="Agencies table" tabIndex={0}>
              <table className="stack-table w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-left">
                    <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Agency</th>
                    <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Owner email</th>
                    <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Bookings</th>
                    <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Rating</th>
                    <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Verified</th>
                    <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Joined</th>
                    <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {agencies.map((agency) => (
                    <tr
                      key={agency.id}
                      className={
                        !agency.isVerified
                          ? 'hover:bg-warning-50 transition-colors'
                          : 'hover:bg-indigo-50/60 transition-colors'
                      }
                    >
                      <td data-label="Agency" className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <SafeImage src={agency.logo} alt={agency.name} className="w-10 h-10 rounded-lg object-cover border border-slate-200 flex-shrink-0" fallback={<><div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center flex-shrink-0">
                              <Building2 className="w-5 h-5 text-indigo-600" />
                            </div></>} />
                          <div>
                            <span className="font-medium text-slate-800 block truncate max-w-[140px]">
                              {agency.name}
                            </span>
                            {agency.city && (
                              <span className="text-xs text-slate-600">{agency.city}</span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td data-label="Owner email" className="px-4 py-3.5 text-slate-600 text-xs">{agency.email ?? '—'}</td>
                      <td data-label="Bookings" className="px-4 py-3.5 text-slate-800 font-medium tabular">
                        {agency.totalBookings.toLocaleString()}
                      </td>
                      <td data-label="Rating" className="px-4 py-3.5">
                        <div className="flex items-center gap-1 text-warning-700">
                          <Star className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                          <span className="text-sm font-medium text-slate-700">
                            {agency.rating.toFixed(1)}
                          </span>
                        </div>
                      </td>
                      <td data-label="Verified" className="px-4 py-3.5">
                        {agency.isVerified ? (
                          <Badge variant="success"><BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />Verified</Badge>
                        ) : (
                          <Badge variant="warning">Pending</Badge>
                        )}
                      </td>
                      <td data-label="Joined" className="px-4 py-3.5 text-slate-500 whitespace-nowrap text-xs">
                        {formatDate(agency.createdAt)}
                      </td>
                      <td data-label="" className="px-4 py-3.5">
                        {!agency.isVerified ? (
                          <Button
                            size="sm"
                            variant="success"
                            onClick={() => handleToggleVerify(agency)}
                            isLoading={actionLoading === agency.id}
                            leftIcon={<BadgeCheck className="w-3.5 h-3.5" />}
                          >
                            Verify
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleToggleVerify(agency)}
                            isLoading={actionLoading === agency.id}
                            leftIcon={<XIcon className="w-3.5 h-3.5" />}
                          >
                            Unverify
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500">
            Page {pagination.page} of {pagination.totalPages}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={pagination.prevPage}
              disabled={!pagination.hasPrev}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={pagination.nextPage}
              disabled={!pagination.hasNext}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
