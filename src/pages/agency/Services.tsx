import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Pencil, Trash2, Search, ImageOff } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { usePagination } from '@/hooks/usePagination'
import { useDebounce } from '@/hooks/useDebounce'
import { PageHeader } from '@/components/admin/PageHeader'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { StatusBadge } from '@/components/dashboard/StatusBadge'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card, CardBody } from '@/components/ui/Card'
import { getServices, deleteService } from '@/api/service.api'
import type { Service } from '@/types'
import { formatCurrency, formatDate } from '@/lib/utils'

export default function AgencyServices() {
  const navigate = useNavigate()

  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 400)
  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null)
  const [deleting, setDeleting] = useState(false)

  const pagination = usePagination(10)

  const { data, loading, execute: refetch } = useApi<{ data: Service[]; meta: { total: number } }>(
    () =>
      getServices({
        page: pagination.page,
        limit: pagination.limit,
        ...(debouncedSearch ? { search: debouncedSearch } : {}),
      }),
    { immediate: true, deps: [pagination.page, pagination.limit, debouncedSearch] }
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

  const handleDelete = useCallback(async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteService(deleteTarget.id)
      setDeleteTarget(null)
      refetch()
    } finally {
      setDeleting(false)
    }
  }, [deleteTarget, refetch])

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Services"
        description="Manage all your service offerings"
        action={{
          label: 'Add Service',
          icon: Plus,
          onClick: () => navigate('/agency/services/new'),
        }}
      />

      {/* Search */}
      <div className="max-w-sm">
        <Input
          placeholder="Search services…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leftIcon={<Search className="w-4 h-4" />}
        />
      </div>

      {/* Table */}
      <Card>
        <CardBody className="p-0">
          {loading ? (
            <div className="divide-y divide-slate-100">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-4 animate-pulse">
                  <div className="w-10 h-10 rounded-lg bg-slate-200 flex-shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-slate-200 rounded w-1/3" />
                    <div className="h-3 bg-slate-100 rounded w-1/4" />
                  </div>
                  <div className="h-6 w-16 bg-slate-100 rounded-full" />
                </div>
              ))}
            </div>
          ) : services.length === 0 ? (
            <div className="py-16 text-center">
              <ImageOff className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-600 font-medium">No services found</p>
              <p className="text-slate-400 text-sm mt-1">
                {debouncedSearch ? 'Try a different search term.' : 'Add your first service to get started.'}
              </p>
              {!debouncedSearch && (
                <Button
                  size="sm"
                  className="mt-4"
                  onClick={() => navigate('/agency/services/new')}
                  leftIcon={<Plus className="w-3.5 h-3.5" />}
                >
                  Add Service
                </Button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-left">
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Thumbnail</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Title</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Category</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Price</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Bookings</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Created</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {services.map((service) => (
                    <tr key={service.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-3">
                        {service.thumbnail ? (
                          <img
                            src={service.thumbnail}
                            alt={service.title}
                            className="w-10 h-10 rounded-lg object-cover border border-slate-200"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center border border-slate-200">
                            <ImageOff className="w-4 h-4 text-slate-400" />
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-3">
                        <p className="font-medium text-slate-900 max-w-[160px] truncate">{service.title}</p>
                      </td>
                      <td className="px-5 py-3">
                        <Badge variant="default">{service.category?.name ?? '—'}</Badge>
                      </td>
                      <td className="px-5 py-3 font-semibold text-slate-900 whitespace-nowrap">
                        {formatCurrency(service.price, service.currency)}
                        <span className="ml-1 text-xs text-slate-400 font-normal">
                          {service.priceType.replace(/_/g, ' ').toLowerCase()}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <Badge variant={service.isActive ? 'success' : 'secondary'}>
                          {service.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                      <td className="px-5 py-3 text-slate-600">{service.totalBookings}</td>
                      <td className="px-5 py-3 text-slate-500 whitespace-nowrap">
                        {formatDate(service.createdAt)}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-1.5">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => navigate(`/agency/services/${service.id}/edit`)}
                            leftIcon={<Pencil className="w-3.5 h-3.5" />}
                          >
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-red-700 hover:bg-red-50 hover:text-red-700"
                            onClick={() => setDeleteTarget(service)}
                            leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                          >
                            Delete
                          </Button>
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
        <div className="flex items-center justify-between pt-2">
          <p className="text-sm text-slate-500">
            Page {pagination.page} of {pagination.totalPages} &mdash; {data?.meta?.total ?? 0} total
          </p>
          <div className="flex gap-2">
            <button
              onClick={pagination.prevPage}
              disabled={!pagination.hasPrev}
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Previous
            </button>
            <button
              onClick={pagination.nextPage}
              disabled={!pagination.hasNext}
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Service"
        description={`Are you sure you want to delete "${deleteTarget?.title}"? This cannot be undone.`}
        confirmLabel="Delete"
        isLoading={deleting}
        variant="danger"
      />
    </div>
  )
}
