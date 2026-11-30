import { useState, useEffect } from 'react'
import { Calendar } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { usePagination } from '@/hooks/usePagination'
import { PageHeader } from '@/components/admin/PageHeader'
import { Card, CardBody } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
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
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 px-3 text-sm rounded-lg border border-slate-200 bg-white text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent min-w-[160px]"
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-2">
          <Input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="h-10 text-sm min-w-[150px]"
            placeholder="From date"
          />
          <span className="text-slate-400 text-sm flex-shrink-0">to</span>
          <Input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="h-10 text-sm min-w-[150px]"
            placeholder="To date"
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
                <div key={i} className="flex items-center gap-4 px-5 py-4 animate-pulse">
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
            <div className="py-16 text-center">
              <Calendar className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 text-sm">No bookings found.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-left bg-slate-50">
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Booking #</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Service</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Client</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Agency</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Amount</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {bookings.map((booking) => (
                    <tr key={booking.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-3.5 font-mono text-xs text-slate-500 whitespace-nowrap">
                        {booking.bookingNumber}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="font-medium text-slate-800 truncate max-w-[160px] block">
                          {booking.service?.title ?? '—'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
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
                      <td className="px-5 py-3.5 text-slate-600 text-xs truncate max-w-[120px]">
                        {booking.agency?.name ?? '—'}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={booking.status} />
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-slate-900 whitespace-nowrap">
                        {formatCurrency(booking.totalAmount, booking.currency)}
                      </td>
                      <td className="px-5 py-3.5 text-slate-500 whitespace-nowrap text-xs">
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
