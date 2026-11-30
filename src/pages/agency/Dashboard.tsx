import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Grid,
  Calendar,
  Users,
  DollarSign,
  Eye,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useApi } from '@/hooks/useApi'
import { StatsCard } from '@/components/dashboard/StatsCard'
import { StatusBadge } from '@/components/dashboard/StatusBadge'
import { RevenueChart } from '@/components/charts/RevenueChart'
import { BookingStatusChart } from '@/components/charts/BookingStatusChart'
import { PageHeader } from '@/components/admin/PageHeader'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { getBookings } from '@/api/booking.api'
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
    .reduce((sum, b) => sum + (b.totalAmount ?? 0), 0)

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
      .reduce((sum, b) => sum + (b.totalAmount ?? 0), 0)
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

  const dashboard = useMemo<AgencyDashboardData>(() => {
    const list: Booking[] = bookingsResp?.data ?? []
    return buildDashboardData(list)
  }, [bookingsResp])

  const agencyName = user?.agency?.name ?? user?.name ?? 'Agency'

  return (
    <div className="space-y-8">
      {/* Header */}
      <PageHeader
        title="Agency Dashboard"
        description={`Welcome back, ${agencyName} — ${formatDate(new Date().toISOString())}`}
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
          colorScheme="amber"
        />
        <StatsCard
          title="Total Clients"
          value={loading ? '—' : dashboard.stats.totalClients}
          icon={Users}
          colorScheme="cyan"
        />
        <StatsCard
          title="Monthly Revenue"
          value={
            loading
              ? '—'
              : formatCurrency(dashboard.stats.monthlyRevenue)
          }
          icon={DollarSign}
          colorScheme="emerald"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RevenueChart
          data={loading ? [] : dashboard.revenueChart}
          title="Revenue — Last 6 Months"
        />
        <BookingStatusChart
          data={loading ? [] : dashboard.bookingStatusChart}
          title="Bookings by Status"
        />
      </div>

      {/* Recent Bookings Table */}
      <Card>
        <CardHeader>
          <h2 className="text-base font-semibold text-slate-900">Recent Bookings</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/agency/bookings')}
          >
            View all
          </Button>
        </CardHeader>
        <CardBody className="p-0">
          {loading ? (
            <div className="divide-y divide-slate-100">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-4 animate-pulse">
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-slate-200 rounded w-1/3" />
                    <div className="h-3 bg-slate-100 rounded w-1/4" />
                  </div>
                  <div className="h-6 w-20 bg-slate-100 rounded-full" />
                </div>
              ))}
            </div>
          ) : dashboard.recentBookings.length === 0 ? (
            <div className="py-14 text-center">
              <Calendar className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 text-sm">No bookings yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-left">
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Client</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Service</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Amount</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Date</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {dashboard.recentBookings.map((booking) => (
                    <tr key={booking.id} className="hover:bg-slate-50 transition-colors">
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
                      <td className="px-5 py-3 font-semibold text-slate-900">
                        {formatCurrency(booking.totalAmount, booking.currency)}
                      </td>
                      <td className="px-5 py-3 text-slate-500 whitespace-nowrap">
                        {formatDate(booking.createdAt)}
                      </td>
                      <td className="px-5 py-3">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => navigate(`/agency/bookings/${booking.id}`)}
                          leftIcon={<Eye className="w-3.5 h-3.5" />}
                        >
                          View
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  )
}
