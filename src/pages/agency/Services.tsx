import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Pencil, Trash2, Search, Briefcase } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { usePagination } from '@/hooks/usePagination'
import { useDebounce } from '@/hooks/useDebounce'
import { PageHeader } from '@/components/admin/PageHeader'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { EmptyState } from '@/components/ui/EmptyState'
import { Pagination } from '@/components/ui/Pagination'
import { TableRegion, RowSkeleton, thCls, thRight, tdCls, tdRight } from './parts'
import { useAuth } from '@/context/AuthContext'
import { getServices, deleteService } from '@/api/service.api'
import type { Service } from '@/types'
import { formatCurrency, formatDate, categoryCode } from '@/lib/utils'
import { SafeImage, initialsOf } from '@/components/brand/Placeholders'

export default function AgencyServices() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const agencyId = user?.agency?.id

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
        ...(agencyId ? { agencyId } : {}),
      } as Parameters<typeof getServices>[0]),
    { immediate: true, deps: [pagination.page, pagination.limit, debouncedSearch, agencyId] }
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
        title="Services"
        description="The services students can book from your agency"
        action={{
          label: 'Add service',
          icon: Plus,
          onClick: () => navigate('/agency/services/new'),
        }}
      />

      {/* Search */}
      <div className="max-w-sm">
        <Input
          label="Search services"
          type="search"
          placeholder="Title or keyword"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leftIcon={<Search className="h-4 w-4" aria-hidden="true" />}
        />
      </div>

      {loading ? (
        <RowSkeleton rows={5} />
      ) : services.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No services found"
          description={debouncedSearch ? 'Try a different search term.' : 'Add your first service to start receiving bookings.'}
          action={debouncedSearch ? undefined : { label: 'Add service', onClick: () => navigate('/agency/services/new') }}
        />
      ) : (
        <TableRegion label="Your services">
          <table className="stack-table w-full min-w-[860px]">
            <thead>
              <tr>
                <th scope="col" className={thCls}>Service</th>
                <th scope="col" className={thCls}>Category</th>
                <th scope="col" className={thRight}>Price</th>
                <th scope="col" className={thCls}>Status</th>
                <th scope="col" className={thRight}>Bookings</th>
                <th scope="col" className={thCls}>Created</th>
                <th scope="col" className={thCls}><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {services.map((service) => (
                <tr key={service.id} className="hover:bg-slate-50">
                  <td data-label="Service" className={tdCls}>
                    <div className="flex items-center gap-3">
                      <SafeImage src={service.thumbnail} alt="" className="h-10 w-10 flex-shrink-0 rounded-md border border-slate-200 object-cover" fallback={<><span
                          aria-hidden="true"
                          className="font-code flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-md bg-indigo-700 text-[11px] text-white"
                        >
                          {service.category ? categoryCode(service.category) : initialsOf(service.title, 3)}
                        </span></>} />
                      <span className="block max-w-[240px] truncate font-semibold text-slate-950">{service.title}</span>
                    </div>
                  </td>
                  <td data-label="Category" className={tdCls}>
                    <span className="font-code text-xs text-slate-800">{categoryCode(service.category)}</span>
                    <span className="ml-2 text-slate-600">{service.category?.name ?? '-'}</span>
                  </td>
                  <td data-label="Price" className={tdRight}>
                    {formatCurrency(service.price, service.currency)}
                    <span className="block text-xs font-normal capitalize text-slate-600">
                      {service.priceType.replace(/_/g, ' ').toLowerCase()}
                    </span>
                  </td>
                  <td data-label="Status" className={tdCls}>
                    <Badge variant={service.isActive ? 'success' : 'secondary'}>
                      {service.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </td>
                  <td data-label="Bookings" className={`${tdCls} text-right tabular`}>{service.totalBookings}</td>
                  <td data-label="Created" className={`${tdCls} whitespace-nowrap`}>{formatDate(service.createdAt)}</td>
                  <td data-label="" className={tdCls}>
                    <div className="flex items-center justify-end gap-1.5">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => navigate(`/agency/services/${service.id}/edit`)}
                        leftIcon={<Pencil className="h-3.5 w-3.5" aria-hidden="true" />}
                        aria-label={`Edit ${service.title}`}
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-danger-700 hover:bg-danger-50 hover:text-danger-700"
                        onClick={() => setDeleteTarget(service)}
                        leftIcon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                        aria-label={`Delete ${service.title}`}
                      >
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableRegion>
      )}

      <Pagination currentPage={pagination.page} totalPages={pagination.totalPages} onPageChange={pagination.setPage} />

      {/* Delete confirm */}
      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete service"
        description={`Are you sure you want to delete "${deleteTarget?.title}"? This cannot be undone.`}
        confirmLabel="Delete"
        isLoading={deleting}
        variant="danger"
      />
    </div>
  )
}
