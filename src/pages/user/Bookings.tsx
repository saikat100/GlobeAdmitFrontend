import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { usePagination } from '@/hooks/usePagination'
import { useDebounce } from '@/hooks/useDebounce'
import { BookingCard } from '@/components/booking/BookingCard'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { getBookings, updateBookingStatus } from '@/api/booking.api'
import type { Booking } from '@/types'
import { cn } from '@/lib/utils'

const TABS = [
  { label: 'All', value: '' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'Confirmed', value: 'CONFIRMED' },
  { label: 'In progress', value: 'IN_PROGRESS' },
  { label: 'Completed', value: 'COMPLETED' },
  { label: 'Cancelled', value: 'CANCELLED' },
] as const

type TabValue = (typeof TABS)[number]['value']

export default function Bookings() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<TabValue>('')
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 400)

  const [cancelTarget, setCancelTarget] = useState<number | null>(null)
  const [cancelling, setCancelling] = useState(false)

  const pagination = usePagination(10)

  const { data, loading, execute } = useApi<{ data: Booking[]; meta: { total: number } }>(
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

  // Reset to first page when tab or search changes
  useEffect(() => {
    pagination.reset()
  }, [activeTab, debouncedSearch])

  const bookings: Booking[] = data?.data ?? []

  const filtered = debouncedSearch
    ? bookings.filter(
        (b) =>
          b.bookingNumber.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
          (b.service?.title ?? '').toLowerCase().includes(debouncedSearch.toLowerCase())
      )
    : bookings

  const handleView = useCallback(
    (id: number) => navigate(`/dashboard/bookings/${id}`),
    [navigate]
  )

  const handleCancelConfirm = useCallback(async () => {
    if (cancelTarget === null) return
    setCancelling(true)
    try {
      await updateBookingStatus(cancelTarget, 'CANCELLED')
      setCancelTarget(null)
      execute()
    } finally {
      setCancelling(false)
    }
  }, [cancelTarget, execute])

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-5">
        <h1 className="op-title text-3xl text-slate-950 sm:text-4xl">My bookings</h1>
        <p className="mt-1 text-sm text-slate-600">Track every booking from request to completion.</p>
      </div>

      <div role="tablist" aria-label="Filter by status" className="flex items-center gap-1 overflow-x-auto border-b border-slate-200">
        {TABS.map((tab) => (
          <button
            key={tab.value}
            role="tab"
            aria-selected={activeTab === tab.value}
            onClick={() => setActiveTab(tab.value)}
            className={cn(
              'flex-shrink-0 whitespace-nowrap rounded-t-md px-4 py-2 text-sm font-semibold transition-colors duration-150',
              activeTab === tab.value
                ? 'bg-indigo-700 text-white'
                : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="max-w-sm">
        <Input
          label="Search"
          placeholder="Booking reference or service"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leftIcon={<Search className="h-4 w-4" />}
        />
      </div>

      <div aria-live="polite">
        {loading ? (
          <div className="space-y-3" role="status" aria-label="Loading bookings">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex gap-4 rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-2/5" />
                  <Skeleton className="h-3 w-1/4" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
                <Skeleton className="h-6 w-20" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No bookings found"
            description={
              debouncedSearch
                ? 'Try a different reference or service name.'
                : activeTab
                  ? 'No bookings with this status yet.'
                  : 'You have not made any bookings yet.'
            }
            action={activeTab || debouncedSearch ? undefined : { label: 'Browse services', onClick: () => navigate('/services') }}
          />
        ) : (
          <ul className="space-y-3">
            {filtered.map((booking) => (
              <li key={booking.id}>
                <BookingCard booking={booking} onView={handleView} onCancel={(id) => setCancelTarget(id)} />
              </li>
            ))}
          </ul>
        )}
      </div>

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <p className="text-sm text-slate-600">
            Page {pagination.page} of {pagination.totalPages}
          </p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={pagination.prevPage} disabled={!pagination.hasPrev}>
              Previous
            </Button>
            <Button variant="outline" size="sm" onClick={pagination.nextPage} disabled={!pagination.hasNext}>
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Cancel confirm dialog */}
      <ConfirmDialog
        open={cancelTarget !== null}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleCancelConfirm}
        title="Cancel this booking?"
        description="Are you sure you want to cancel this booking? This action cannot be undone."
        confirmLabel="Yes, cancel booking"
        isLoading={cancelling}
        variant="danger"
      />
    </div>
  )
}
