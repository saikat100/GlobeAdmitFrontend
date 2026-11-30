import { useState, useEffect } from 'react'
import { Search, Briefcase, Star, Eye, EyeOff } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { useDebounce } from '@/hooks/useDebounce'
import { usePagination } from '@/hooks/usePagination'
import { PageHeader } from '@/components/admin/PageHeader'
import { Card, CardBody } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { getAdminServices, toggleFeatured, toggleServiceActive } from '@/api/admin.api'
import { formatCurrency } from '@/lib/utils'
import type { Service } from '@/types'
import { PriceType } from '@/types'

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

// ─── Toggle Switch ─────────────────────────────────────────────────────────────

function ToggleSwitch({
  checked,
  onChange,
  disabled,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed ${
        checked ? 'bg-indigo-600' : 'bg-slate-200'
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
          checked ? 'translate-x-4' : 'translate-x-0'
        }`}
      />
    </button>
  )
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
                <div key={i} className="flex items-center gap-4 px-5 py-4 animate-pulse">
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
            <div className="py-16 text-center">
              <Briefcase className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 text-sm">No services found.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-left bg-slate-50">
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Service</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Agency</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Category</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Price</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Rating</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Featured</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Active</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {services.map((service) => (
                    <tr key={service.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          {service.thumbnail ? (
                            <img
                              src={service.thumbnail}
                              alt={service.title}
                              className="w-10 h-10 rounded-lg object-cover border border-slate-200 flex-shrink-0"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                              <Briefcase className="w-5 h-5 text-slate-400" />
                            </div>
                          )}
                          <span className="font-medium text-slate-800 truncate max-w-[180px] block">
                            {service.title}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-slate-600 text-xs truncate max-w-[120px]">
                        {service.agency?.name ?? '—'}
                      </td>
                      <td className="px-5 py-3.5">
                        {service.category ? (
                          <Badge variant="default">{service.category.name}</Badge>
                        ) : (
                          <span className="text-slate-400 text-xs">—</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 font-medium text-slate-800 whitespace-nowrap text-xs">
                        {priceLabel(service)}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-1 text-amber-500">
                          <Star className="w-3.5 h-3.5 fill-current" />
                          <span className="text-sm font-medium text-slate-700">
                            {service.rating.toFixed(1)}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <ToggleSwitch
                          checked={service.isFeatured}
                          onChange={() => handleToggleFeatured(service)}
                          disabled={togglingFeatured === service.id}
                        />
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <ToggleSwitch
                            checked={service.isActive}
                            onChange={() => handleToggleActive(service)}
                            disabled={togglingActive === service.id}
                          />
                          {service.isActive ? (
                            <Eye className="w-3.5 h-3.5 text-slate-400" />
                          ) : (
                            <EyeOff className="w-3.5 h-3.5 text-slate-300" />
                          )}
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
