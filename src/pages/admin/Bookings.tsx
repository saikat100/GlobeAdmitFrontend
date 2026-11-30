import { useState, useEffect } from 'react'
import { Calendar } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { usePagination } from '@/hooks/usePagination'
import { PageHeader } from '@/components/admin/PageHeader'
import { Card, CardBody } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { Input } from '@/components/ui/Input'
import { StatusBadge } from '@/components/dashboard/StatusBadge'
import { getAdminBookings } from '@/api/admin.api'
import { formatDate, formatCurrency } from '@/lib/utils'
import type { Booking } from '@/types'
import { BookingStatus } from '@/types'

// ─── Helpers ───────────────────────────────────────────────────────────────────

const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: 'ALL', label: 'All Statuses' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'CANCELLED', label: 'Cancelled' },
  { value: 'REJECTED', label: 'Rejected' },
]

// ─── Component ─────────────────────────────────────────────────────────────────

export default function AdminBookings() {
  const [statusFilter, setStatusFilter] = useState<string>('ALL')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  const pagination = usePagination(15)

  const { data, loading } = useApi<{
    data: Booking[]
    meta: { total: number; page: number; limit: number; totalPages: number }
  }>(
    () =>
      getAdminBookings({
        page: pagination.page,
        limit: pagination.limit,
        status: statusFilter !== 'ALL' ? statusFilter : undefined,
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
      }),
    { immediate: true, deps: [pagination.page, statusFilter, dateFrom, dateTo] }
  )

  useEffect(() => {
    if (data?.meta?.total !== undefined) {
      pagination.setTotal(data.meta.total)
    }
  }, [data?.meta?.total])

  useEffect(() => {
    pagination.reset()
  }, [statusFilter, dateFrom, dateTo])

  const bookings: Booking[] = data?.data ?? []
  const total = data?.meta?.total ?? 0

  return (
    <div className="space-y-6">
      <PageHeader
        title="Bookings"
        description={total > 0 ? `${total.toLocaleString()} total bookings` : undefined}
      />

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 flex-wrap">
        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 w-full sm:w-auto sm:min-w-[150px] rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600"
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-end sm:[&>div]:w-44">
          <Input
            label="From"
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="h-10 min-w-0 text-sm"
          />
          <Input
            label="To"
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="h-10 min-w-0 text-sm"
          />
        </div>

        {(dateFrom || dateTo || statusFilter !== 'ALL') && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setStatusFilter('ALL')
              setDateFrom('')
              setDateTo('')
            }}
          >
            Clear Filters
          </Button>
        )}
      </div>

      {/* Table */}
      <Card>
        <CardBody className="p-0">
          {loading ? (
            <div className="divide-y divide-slate-100">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-4 animate-pulse motion-reduce:animate-none">
                  <div className="h-3.5 bg-slate-200 rounded w-24 flex-shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3.5 bg-slate-200 rounded w-1/3" />
                    <div className="h-3 bg-slate-100 rounded w-1/4" />
                  </div>
                  <div className="h-6 w-20 bg-slate-100 rounded-full" />
                  <div className="h-3.5 bg-slate-100 rounded w-16" />
                </div>
              ))}
            </div>
          ) : bookings.length === 0 ? (
            <EmptyState icon={Calendar} title="No bookings found" description="Try a different status or date range." />
          ) : (
            <div className="overflow-x-auto" role="region" aria-label="Bookings table" tabIndex={0}>
              <table className="stack-table w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-left">
                    <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Booking #</th>
                    <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Service</th>
                    <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Client</th>
                    <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Agency</th>
                    <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Status</th>
                    <th scope="col" className="px-4 py-3 text-right font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Amount</th>
                    <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bookings.map((booking) => (
                    <tr key={booking.id} className="hover:bg-indigo-50/60 transition-colors">
                      <td data-label="Booking #" className="px-4 py-3.5 font-code text-xs text-slate-800 whitespace-nowrap">
                        {booking.bookingNumber}
                      </td>
                      <td data-label="Service" className="px-4 py-3.5">
                        <span className="font-medium text-slate-800 truncate max-w-[160px] block">
                          {booking.service?.title ?? '—'}
                        </span>
                      </td>
                      <td data-label="Client" className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          {booking.user?.avatar ? (
                            <img
                              src={booking.user.avatar}
                              alt={booking.user.name}
                              className="w-7 h-7 rounded-full object-cover border border-slate-200 flex-shrink-0"
                            />
                          ) : (
                            <div className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
                              <span className="text-xs font-bold text-indigo-600">
                                {(booking.user?.name ?? 'U')[0].toUpperCase()}
                              </span>
                            </div>
                          )}
                          <span className="text-slate-700 text-xs truncate max-w-[100px]">
                            {booking.user?.name ?? '—'}
                          </span>
                        </div>
                      </td>
                      <td data-label="Agency" className="px-4 py-3.5 text-slate-600 text-xs truncate max-w-[120px]">
                        {booking.agency?.name ?? '—'}
                      </td>
                      <td data-label="Status" className="px-4 py-3.5">
                        <StatusBadge status={booking.status} />
                      </td>
                      <td data-label="Amount" className="px-4 py-3.5 text-right font-semibold text-slate-900 whitespace-nowrap tabular">
                        {formatCurrency(booking.totalAmount, booking.currency)}
                      </td>
                      <td data-label="Date" className="px-4 py-3.5 text-slate-500 whitespace-nowrap text-xs">
                        {formatDate(booking.createdAt)}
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
