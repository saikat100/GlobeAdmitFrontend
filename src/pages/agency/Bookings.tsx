import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, CheckCircle, PlayCircle, Flag, Search } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { usePagination } from '@/hooks/usePagination'
import { useDebounce } from '@/hooks/useDebounce'
import { PageHeader } from '@/components/admin/PageHeader'
import { StatusBadge } from '@/components/dashboard/StatusBadge'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { Avatar } from '@/components/ui/Avatar'
import { EmptyState } from '@/components/ui/EmptyState'
import { Pagination } from '@/components/ui/Pagination'
import { TableRegion, RowSkeleton, thCls, thRight, tdCls, tdRight } from './parts'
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
  { label: 'In progress', value: 'IN_PROGRESS' },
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
    title: 'Confirm booking',
    description: 'Are you sure you want to confirm this booking? The student will be notified.',
  },
  ['IN_PROGRESS']: {
    title: 'Start work',
    description: 'Mark this booking as in progress? This indicates work has begun.',
  },
  ['COMPLETED']: {
    title: 'Complete booking',
    description: 'Mark this booking as completed? This action finalizes the booking.',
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
        description="Manage student bookings for your services"
      />

      {/* Status filter */}
      <div role="group" aria-label="Filter by status" className="flex gap-1.5 overflow-x-auto pb-1">
        {TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => setActiveTab(tab.value)}
            aria-pressed={activeTab === tab.value}
            className={cn(
              'whitespace-nowrap rounded-md px-3.5 py-2 text-sm font-semibold transition-colors',
              activeTab === tab.value
                ? 'bg-indigo-700 text-white'
                : 'bg-white text-slate-700 ring-1 ring-inset ring-slate-300 hover:bg-indigo-50 hover:text-indigo-800'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="max-w-sm">
        <Input
          label="Search this page"
          type="search"
          placeholder="Ref, student or service"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leftIcon={<Search className="h-4 w-4" aria-hidden="true" />}
        />
      </div>

      {loading ? (
        <RowSkeleton rows={6} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No bookings found"
          description={
            debouncedSearch
              ? 'Try a different search term.'
              : activeTab
                ? 'No bookings have this status.'
                : 'Bookings from students will appear here.'
          }
        />
      ) : (
        <TableRegion label="Bookings">
          <table className="stack-table w-full min-w-[900px]">
            <thead>
              <tr>
                <th scope="col" className={thCls}>Ref</th>
                <th scope="col" className={thCls}>Student</th>
                <th scope="col" className={thCls}>Service</th>
                <th scope="col" className={thCls}>Status</th>
                <th scope="col" className={thRight}>Amount</th>
                <th scope="col" className={thCls}>Date</th>
                <th scope="col" className={thCls}><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((booking) => {
                const action = STATUS_ACTIONS[booking.status]
                return (
                  <tr key={booking.id} className="hover:bg-slate-50">
                    <td data-label="Ref" className={tdCls}>
                      <span className="font-code text-xs text-slate-800">{booking.bookingNumber}</span>
                    </td>
                    <td data-label="Student" className={tdCls}>
                      <div className="flex items-center gap-2.5">
                        <Avatar src={booking.user?.avatar} name={booking.user?.name ?? 'Student'} size="sm" />
                        <span className="max-w-[140px] truncate font-semibold text-slate-900">
                          {booking.user?.name ?? '-'}
                        </span>
                      </div>
                    </td>
                    <td data-label="Service" className={tdCls}>
                      <span className="block max-w-[200px] truncate">{booking.service?.title ?? '-'}</span>
                    </td>
                    <td data-label="Status" className={tdCls}>
                      <StatusBadge status={booking.status} />
                    </td>
                    <td data-label="Amount" className={tdRight}>{formatCurrency(booking.totalAmount, booking.currency)}</td>
                    <td data-label="Date" className={`${tdCls} whitespace-nowrap`}>{formatDate(booking.createdAt)}</td>
                    <td data-label="" className={tdCls}>
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => navigate(`/agency/bookings/${booking.id}`)}
                          leftIcon={<Eye className="h-3.5 w-3.5" aria-hidden="true" />}
                          aria-label={`View booking ${booking.bookingNumber}`}
                        >
                          View
                        </Button>
                        {action && (
                          <Button
                            size="sm"
                            variant={action.variant}
                            onClick={() => setActionTarget({ booking, action })}
                            leftIcon={<action.icon className="h-3.5 w-3.5" aria-hidden="true" />}
                            aria-label={`${action.label} booking ${booking.bookingNumber}`}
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
        </TableRegion>
      )}

      <Pagination currentPage={pagination.page} totalPages={pagination.totalPages} onPageChange={pagination.setPage} />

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
