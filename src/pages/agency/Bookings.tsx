import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, CheckCircle, PlayCircle, Flag, Search } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { usePagination } from '@/hooks/usePagination'
import { useDebounce } from '@/hooks/useDebounce'
import { PageHeader } from '@/components/admin/PageHeader'
import { StatusBadge } from '@/components/dashboard/StatusBadge'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { Card, CardBody } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { getBookings, updateBookingStatus } from '@/api/booking.api'
import type { Booking } from '@/types'
import { BookingStatus } from '@/types'
import { formatDate, formatCurrency, cn } from '@/lib/utils'

// ─── Tabs ──────────────────────────────────────────────────────────────────────

const TABS = [
  { label: 'All', value: '' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'Confirmed', value: 'CONFIRMED' },
  { label: 'In Progress', value: 'IN_PROGRESS' },
  { label: 'Completed', value: 'COMPLETED' },
  { label: 'Cancelled', value: 'CANCELLED' },
] as const

type TabValue = (typeof TABS)[number]['value']

// ─── Status Action Config ─────────────────────────────────────────────────────

interface StatusAction {
  label: string
  nextStatus: BookingStatus
  icon: React.ElementType
  variant: 'default' | 'success' | 'outline'
}

const STATUS_ACTIONS: Partial<Record<BookingStatus, StatusAction>> = {
  ['PENDING']: {
    label: 'Confirm',
    nextStatus: 'CONFIRMED',
    icon: CheckCircle,
    variant: 'default',
  },
  ['CONFIRMED']: {
    label: 'Start',
    nextStatus: 'IN_PROGRESS',
    icon: PlayCircle,
    variant: 'outline',
  },
  ['IN_PROGRESS']: {
    label: 'Complete',
    nextStatus: 'COMPLETED',
    icon: Flag,
    variant: 'success',
  },
}

const CONFIRM_MESSAGES: Partial<Record<BookingStatus, { title: string; description: string }>> = {
  ['CONFIRMED']: {
    title: 'Confirm Booking',
    description: 'Are you sure you want to confirm this booking? The client will be notified.',
  },
  ['IN_PROGRESS']: {
    title: 'Start Booking',
    description: 'Mark this booking as In Progress? This indicates work has begun.',
  },
  ['COMPLETED']: {
    title: 'Complete Booking',
    description: 'Mark this booking as Completed? This action finalizes the booking.',
  },
}

// ─── Component ─────────────────────────────────────────────────────────────────

export default function AgencyBookings() {
  const navigate = useNavigate()

  const [activeTab, setActiveTab] = useState<TabValue>('')
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 400)

  const [actionTarget, setActionTarget] = useState<{ booking: Booking; action: StatusAction } | null>(null)
  const [actioning, setActioning] = useState(false)

  const pagination = usePagination(10)

  const { data, loading, execute: refetch } = useApi<{ data: Booking[]; meta: { total: number } }>(
    () =>
      getBookings({
        page: pagination.page,
        limit: pagination.limit,
        ...(activeTab ? { status: activeTab } : {}),
      }),
    { immediate: true, deps: [pagination.page, pagination.limit, activeTab] }
  )

  useEffect(() => {
    if (data?.meta?.total !== undefined) {
      pagination.setTotal(data.meta.total)
    }
  }, [data?.meta?.total])

  useEffect(() => {
    pagination.reset()
  }, [activeTab, debouncedSearch])

  const bookings: Booking[] = data?.data ?? []

  const filtered = debouncedSearch
    ? bookings.filter(
        (b) =>
          b.bookingNumber.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
          (b.user?.name ?? '').toLowerCase().includes(debouncedSearch.toLowerCase()) ||
          (b.service?.title ?? '').toLowerCase().includes(debouncedSearch.toLowerCase())
      )
    : bookings

  const handleAction = useCallback(async () => {
    if (!actionTarget) return
    setActioning(true)
    try {
      await updateBookingStatus(actionTarget.booking.id, actionTarget.action.nextStatus)
      setActionTarget(null)
      refetch()
    } finally {
      setActioning(false)
    }
  }, [actionTarget, refetch])

  const confirmInfo = actionTarget
    ? CONFIRM_MESSAGES[actionTarget.action.nextStatus]
    : undefined

  return (
    <div className="space-y-6">
      <PageHeader
        title="Bookings"
        description="Manage client bookings for your services"
      />

      {/* Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto pb-1 border-b border-slate-200 scrollbar-none">
        {TABS.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setActiveTab(tab.value)}
            className={cn(
              'px-4 py-2 text-sm font-medium rounded-t-md whitespace-nowrap transition-colors duration-150',
              activeTab === tab.value
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="max-w-sm">
        <Input
          placeholder="Search by #, client, or service…"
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
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-4 animate-pulse">
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-slate-200 rounded w-1/3" />
                    <div className="h-3 bg-slate-100 rounded w-1/4" />
                  </div>
                  <div className="h-6 w-20 bg-slate-100 rounded-full" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center">
              <Search className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-600 font-medium">No bookings found</p>
              <p className="text-slate-400 text-sm mt-1">
                {debouncedSearch
                  ? 'Try a different search term.'
                  : activeTab
                  ? 'No bookings with this status.'
                  : 'No bookings yet.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-left">
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Booking #</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Client</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Service</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Amount</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Date</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filtered.map((booking) => {
                    const action = STATUS_ACTIONS[booking.status]
                    return (
                      <tr key={booking.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-5 py-3">
                          <span className="font-mono text-xs text-slate-600 tracking-wide">
                            {booking.bookingNumber}
                          </span>
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2.5">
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
                            <span className="font-medium text-slate-800 truncate max-w-[120px]">
                              {booking.user?.name ?? '—'}
                            </span>
                          </div>
                        </td>
                        <td className="px-5 py-3 text-slate-600 truncate max-w-[150px]">
                          {booking.service?.title ?? '—'}
                        </td>
                        <td className="px-5 py-3">
                          <StatusBadge status={booking.status} />
                        </td>
                        <td className="px-5 py-3 font-semibold text-slate-900 whitespace-nowrap">
                          {formatCurrency(booking.totalAmount, booking.currency)}
                        </td>
                        <td className="px-5 py-3 text-slate-500 whitespace-nowrap">
                          {formatDate(booking.createdAt)}
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-1.5">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => navigate(`/agency/bookings/${booking.id}`)}
                              leftIcon={<Eye className="w-3.5 h-3.5" />}
                            >
                              View
                            </Button>
                            {action && (
                              <Button
                                size="sm"
                                variant={action.variant}
                                onClick={() => setActionTarget({ booking, action })}
                                leftIcon={<action.icon className="w-3.5 h-3.5" />}
                              >
                                {action.label}
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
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
            Page {pagination.page} of {pagination.totalPages}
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

      {/* Status change confirm dialog */}
      {actionTarget && confirmInfo && (
        <ConfirmDialog
          open={!!actionTarget}
          onClose={() => setActionTarget(null)}
          onConfirm={handleAction}
          title={confirmInfo.title}
          description={confirmInfo.description}
          confirmLabel={actionTarget.action.label}
          isLoading={actioning}
          variant="default"
        />
      )}
    </div>
  )
}
