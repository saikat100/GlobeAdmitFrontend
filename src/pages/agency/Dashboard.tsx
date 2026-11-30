import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Grid,
  Calendar,
  Users,
  Wallet,
  Eye,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useApi } from '@/hooks/useApi'
import { StatsCard } from '@/components/dashboard/StatsCard'
import { StatusBadge } from '@/components/dashboard/StatusBadge'
import { RevenueChart } from '@/components/charts/RevenueChart'
import { BookingStatusChart } from '@/components/charts/BookingStatusChart'
import { PageHeader } from '@/components/admin/PageHeader'
import { Button } from '@/components/ui/Button'
import { getBookings } from '@/api/booking.api'
import { getServices } from '@/api/service.api'
import { Avatar } from '@/components/ui/Avatar'
import { EmptyState } from '@/components/ui/EmptyState'
import { TableRegion, RowSkeleton, thCls, thRight, tdCls, tdRight, dominantCurrency } from './parts'
import type { Booking } from '@/types'
import { BookingStatus } from '@/types'
import { formatDate, formatCurrency } from '@/lib/utils'

// ─── Types ─────────────────────────────────────────────────────────────────────

interface AgencyDashboardStats {
  totalServices: number
  activeBookings: number
  totalClients: number
  monthlyRevenue: number
}

interface AgencyDashboardData {
  stats: AgencyDashboardStats
  revenueChart: { month: string; revenue: number }[]
  bookingStatusChart: { status: string; count: number }[]
  recentBookings: Booking[]
}

// ─── Helpers ───────────────────────────────────────────────────────────────────

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function buildDashboardData(bookings: Booking[]): AgencyDashboardData {
  const now = new Date()

  // Stats
  const activeStatuses = ['PENDING', 'CONFIRMED', 'IN_PROGRESS']
  const activeBookings = bookings.filter((b) => activeStatuses.includes(b.status)).length
  const clientIds = new Set(bookings.map((b) => b.userId))
  const totalClients = clientIds.size

  const monthlyRevenue = bookings
    .filter((b) => {
      const d = new Date(b.createdAt)
      return (
        b.status === 'COMPLETED' &&
        d.getMonth() === now.getMonth() &&
        d.getFullYear() === now.getFullYear()
      )
    })
    .reduce((sum, b) => sum + Number(b.totalAmount ?? 0), 0)

  // Revenue chart — last 6 months
  const revenueChart: { month: string; revenue: number }[] = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const month = MONTH_NAMES[d.getMonth()]
    const revenue = bookings
      .filter((b) => {
        const bd = new Date(b.createdAt)
        return (
          b.status === 'COMPLETED' &&
          bd.getMonth() === d.getMonth() &&
          bd.getFullYear() === d.getFullYear()
        )
      })
      .reduce((sum, b) => sum + Number(b.totalAmount ?? 0), 0)
    revenueChart.push({ month, revenue })
  }

  // Booking status chart
  const statusCounts: Record<string, number> = {}
  for (const b of bookings) {
    statusCounts[b.status] = (statusCounts[b.status] ?? 0) + 1
  }
  const bookingStatusChart = Object.entries(statusCounts).map(([status, count]) => ({ status, count }))

  // Recent 5
  const recentBookings = [...bookings]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5)

  return {
    stats: {
      totalServices: 0, // populated separately
      activeBookings,
      totalClients,
      monthlyRevenue,
    },
    revenueChart,
    bookingStatusChart,
    recentBookings,
  }
}

// ─── Component ─────────────────────────────────────────────────────────────────

export default function AgencyDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const { data: bookingsResp, loading } = useApi<{ data: Booking[]; meta: { total: number } }>(
    () => getBookings({ page: 1, limit: 200 }),
    { immediate: true }
  )

  const agencyId = user?.agency?.id
  const { data: servicesResp } = useApi<{ data: unknown[]; meta: { total: number } }>(
    () => getServices({ page: 1, limit: 1, ...(agencyId ? { agencyId } : {}) } as Parameters<typeof getServices>[0]),
    { immediate: true, deps: [agencyId] }
  )

  const dashboard = useMemo<AgencyDashboardData>(() => {
    const list: Booking[] = bookingsResp?.data ?? []
    const built = buildDashboardData(list)
    built.stats.totalServices = servicesResp?.meta?.total ?? 0
    return built
  }, [bookingsResp, servicesResp])

  const currency = useMemo(() => dominantCurrency(bookingsResp?.data ?? []), [bookingsResp])

  const agencyName = user?.agency?.name ?? user?.name ?? 'Agency'

  return (
    <div className="space-y-8">
      {/* Header */}
      <PageHeader
        title="Dashboard"
        description={`${agencyName} \u00b7 ${formatDate(new Date().toISOString())}`}
      />

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Services"
          value={loading ? '—' : dashboard.stats.totalServices}
          icon={Grid}
          colorScheme="indigo"
        />
        <StatsCard
          title="Active Bookings"
          value={loading ? '—' : dashboard.stats.activeBookings}
          icon={Calendar}
          colorScheme="warning"
        />
        <StatsCard
          title="Total Clients"
          value={loading ? '—' : dashboard.stats.totalClients}
          icon={Users}
          colorScheme="info"
        />
        <StatsCard
          title={`Revenue, ${MONTH_NAMES[new Date().getMonth()]} so far`}
          description="Completed bookings this month"
          value={
            loading
              ? '—'
              : formatCurrency(dashboard.stats.monthlyRevenue, currency)
          }
          icon={Wallet}
          colorScheme="success"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RevenueChart
          data={loading ? [] : dashboard.revenueChart}
          title="Revenue, last 6 months"
          note={`Monthly totals of completed bookings. ${MONTH_NAMES[new Date().getMonth()]} is the month so far, so it may be lower than a full month.`}
          currency={currency}
        />
        <BookingStatusChart
          data={loading ? [] : dashboard.bookingStatusChart}
          title="Bookings by Status"
        />
      </div>

      {/* Recent bookings */}
      <section aria-labelledby="recent-bookings-title" className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 id="recent-bookings-title" className="font-display text-lg font-bold text-slate-950">
            Recent bookings
          </h2>
          <Button variant="ghost" size="sm" onClick={() => navigate('/agency/bookings')}>
            View all
          </Button>
        </div>

        {loading ? (
          <RowSkeleton rows={5} />
        ) : dashboard.recentBookings.length === 0 ? (
          <EmptyState icon={Calendar} title="No bookings yet" description="New bookings from clients will show up here." />
        ) : (
          <TableRegion label="Recent bookings">
            <table className="w-full min-w-[720px]">
              <thead>
                <tr>
                  <th scope="col" className={thCls}>Ref</th>
                  <th scope="col" className={thCls}>Client</th>
                  <th scope="col" className={thCls}>Service</th>
                  <th scope="col" className={thCls}>Status</th>
                  <th scope="col" className={thRight}>Amount</th>
                  <th scope="col" className={thCls}>Date</th>
                  <th scope="col" className={thCls}><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {dashboard.recentBookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-slate-50">
                    <td className={tdCls}>
                      <span className="font-code text-xs text-slate-800">{booking.bookingNumber}</span>
                    </td>
                    <td className={tdCls}>
                      <div className="flex items-center gap-2.5">
                        <Avatar src={booking.user?.avatar} name={booking.user?.name ?? 'Client'} size="sm" />
                        <span className="max-w-[140px] truncate font-semibold text-slate-900">
                          {booking.user?.name ?? '-'}
                        </span>
                      </div>
                    </td>
                    <td className={tdCls}>
                      <span className="block max-w-[200px] truncate">{booking.service?.title ?? '-'}</span>
                    </td>
                    <td className={tdCls}>
                      <StatusBadge status={booking.status} />
                    </td>
                    <td className={tdRight}>{formatCurrency(booking.totalAmount, booking.currency)}</td>
                    <td className={`${tdCls} whitespace-nowrap`}>{formatDate(booking.createdAt)}</td>
                    <td className={tdCls}>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => navigate(`/agency/bookings/${booking.id}`)}
                        leftIcon={<Eye className="h-3.5 w-3.5" aria-hidden="true" />}
                        aria-label={`View booking ${booking.bookingNumber}`}
                      >
                        View
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableRegion>
        )}
      </section>
    </div>
  )
}
