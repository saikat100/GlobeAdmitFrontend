import { useState, useEffect } from 'react'
import { Search, Briefcase, Star } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { useDebounce } from '@/hooks/useDebounce'
import { usePagination } from '@/hooks/usePagination'
import { PageHeader } from '@/components/admin/PageHeader'
import { Card, CardBody } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { EmptyState } from '@/components/ui/EmptyState'
import { ToggleSwitch } from '@/components/admin/ToggleSwitch'
import { getAdminServices, toggleFeatured, toggleServiceActive } from '@/api/admin.api'
import { formatCurrency } from '@/lib/utils'
import type { Service } from '@/types'
import { PriceType } from '@/types'
import { SafeImage } from '@/components/brand/Placeholders'

// ─── Helpers ───────────────────────────────────────────────────────────────────

function priceLabel(service: Service): string {
  const amount = formatCurrency(service.price, service.currency)
  switch (service.priceType) {
    case 'STARTING_FROM':
      return `From ${amount}`
    case 'PER_PERSON':
      return `${amount}/person`
    case 'NEGOTIABLE':
      return 'Negotiable'
    default:
      return amount
  }
}

// ─── Component ─────────────────────────────────────────────────────────────────

export default function AdminServices() {
  const [search, setSearch] = useState('')
  const [togglingFeatured, setTogglingFeatured] = useState<number | null>(null)
  const [togglingActive, setTogglingActive] = useState<number | null>(null)

  const debouncedSearch = useDebounce(search, 400)
  const pagination = usePagination(12)

  const { data, loading, execute: reload } = useApi<{
    data: Service[]
    meta: { total: number; page: number; limit: number; totalPages: number }
  }>(
    () =>
      getAdminServices({
        page: pagination.page,
        limit: pagination.limit,
        search: debouncedSearch || undefined,
      }),
    { immediate: true, deps: [pagination.page, debouncedSearch] }
  )

  useEffect(() => {
    if (data?.meta?.total !== undefined) {
      pagination.setTotal(data.meta.total)
    }
  }, [data?.meta?.total])

  useEffect(() => {
    pagination.reset()
  }, [debouncedSearch])

  const services: Service[] = data?.data ?? []

  const handleToggleFeatured = async (service: Service) => {
    setTogglingFeatured(service.id)
    try {
      await toggleFeatured(service.id, !service.isFeatured)
      reload()
    } finally {
      setTogglingFeatured(null)
    }
  }

  const handleToggleActive = async (service: Service) => {
    setTogglingActive(service.id)
    try {
      await toggleServiceActive(service.id, !service.isActive)
      reload()
    } finally {
      setTogglingActive(null)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Services" description="Manage all platform services" />

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 min-w-0">
          <Input
            aria-label="Search services"
            placeholder="Search services…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search className="w-4 h-4" />}
          />
        </div>
      </div>

      {/* Table */}
      <Card>
        <CardBody className="p-0">
          {loading ? (
            <div className="divide-y divide-slate-100">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-4 animate-pulse motion-reduce:animate-none">
                  <div className="w-10 h-10 rounded-lg bg-slate-200 flex-shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3.5 bg-slate-200 rounded w-2/5" />
                    <div className="h-3 bg-slate-100 rounded w-1/4" />
                  </div>
                  <div className="h-5 w-9 bg-slate-100 rounded-full" />
                  <div className="h-5 w-9 bg-slate-100 rounded-full" />
                </div>
              ))}
            </div>
          ) : services.length === 0 ? (
            <EmptyState icon={Briefcase} title="No services found" description="Try a different search." />
          ) : (
            <div className="overflow-x-auto" role="region" aria-label="Services table" tabIndex={0}>
              <table className="stack-table w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-left">
                    <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Service</th>
                    <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Agency</th>
                    <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Category</th>
                    <th scope="col" className="px-4 py-3 text-right font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Price</th>
                    <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Rating</th>
                    <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Featured</th>
                    <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Active</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {services.map((service) => (
                    <tr key={service.id} className="hover:bg-indigo-50/60 transition-colors">
                      <td data-label="Service" className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <SafeImage src={service.thumbnail} alt={service.title} className="w-10 h-10 rounded-lg object-cover border border-slate-200 flex-shrink-0" fallback={<><div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                              <Briefcase className="w-5 h-5 text-slate-600" aria-hidden="true" />
                            </div></>} />
                          <span className="font-medium text-slate-800 truncate max-w-[180px] block">
                            {service.title}
                          </span>
                        </div>
                      </td>
                      <td data-label="Agency" className="px-4 py-3.5 text-slate-600 text-xs truncate max-w-[120px]">
                        {service.agency?.name ?? '—'}
                      </td>
                      <td data-label="Category" className="px-4 py-3.5">
                        {service.category ? (
                          <Badge variant="default">{service.category.name}</Badge>
                        ) : (
                          <span className="text-slate-600 text-xs">—</span>
                        )}
                      </td>
                      <td data-label="Price" className="px-4 py-3.5 text-right font-semibold text-slate-900 whitespace-nowrap tabular">
                        {priceLabel(service)}
                      </td>
                      <td data-label="Rating" className="px-4 py-3.5">
                        <div className="flex items-center gap-1 text-warning-700">
                          <Star className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                          <span className="text-sm font-medium text-slate-700">
                            {service.rating.toFixed(1)}
                          </span>
                        </div>
                      </td>
                      <td data-label="Featured" className="px-4 py-3.5">
                        <ToggleSwitch
                          label={`Featured: ${service.title}`}
                          checked={service.isFeatured}
                          onChange={() => handleToggleFeatured(service)}
                          disabled={togglingFeatured === service.id}
                        />
                      </td>
                      <td data-label="Active" className="px-4 py-3.5">
                        <div className="flex items-center gap-1">
                          <ToggleSwitch
                            label={`Active: ${service.title}`}
                            checked={service.isActive}
                            onChange={() => handleToggleActive(service)}
                            disabled={togglingActive === service.id}
                          />
                          <span className="text-xs font-semibold text-slate-700">{service.isActive ? 'Live' : 'Hidden'}</span>
                        </div>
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
