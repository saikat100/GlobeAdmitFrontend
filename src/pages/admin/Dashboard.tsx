import { useMemo } from 'react'
import {
  Users,
  Building2,
  Calendar,
  Banknote,
  CheckCircle2,
} from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { StatsCard } from '@/components/dashboard/StatsCard'
import { StatusBadge } from '@/components/dashboard/StatusBadge'
import { AreaChart } from '@/components/charts/AreaChart'
import { RevenueChart } from '@/components/charts/RevenueChart'
import { PageHeader } from '@/components/admin/PageHeader'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { getAdminDashboard, toggleAgencyVerification } from '@/api/admin.api'
import { formatDate, formatCurrency, fillMonthlySeries } from '@/lib/utils'
import type { Agency, Booking } from '@/types'
import { SafeImage } from '@/components/brand/Placeholders'

// ─── Types ─────────────────────────────────────────────────────────────────────

interface AdminDashboardStats {
  totalUsers: number
  totalAgencies: number
  totalBookings: number
  totalRevenue: number
}

interface AdminDashboardData {
  stats: AdminDashboardStats
  userGrowth: { month: string; users: number }[]
  revenueChart: { month: string; revenue: number }[]
  pendingVerifications: Agency[]
  recentBookings: Booking[]
}

// ─── Component ─────────────────────────────────────────────────────────────────

export default function AdminDashboard() {
  const { data, loading, execute: reload } = useApi<AdminDashboardData>(
    () => getAdminDashboard(),
    { immediate: true }
  )

  const { execute: runVerify } = useApi(toggleAgencyVerification, { immediate: false })

  const handleVerify = async (agencyId: number) => {
    await runVerify(agencyId)
    reload()
  }

  const stats = data?.stats
  // Revenue totals carry no currency of their own: use the most common one in recent bookings.
  const currency = (() => {
    const counts = new Map<string, number>()
    for (const b of data?.recentBookings ?? []) {
      const c = (b.currency || '').toUpperCase()
      if (c) counts.set(c, (counts.get(c) ?? 0) + 1)
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'USD'
  })()
  const userGrowthSeries = fillMonthlySeries(data?.userGrowth ?? [], 'users')
  const revenueChart = fillMonthlySeries(data?.revenueChart ?? [], 'revenue')
  const monthNow = userGrowthSeries[userGrowthSeries.length - 1]?.month ?? ''
  const pendingVerifications = data?.pendingVerifications ?? []
  const recentBookings = data?.recentBookings ?? []

  return (
    <div className="space-y-8">
      <PageHeader
        title="Admin Dashboard"
        description="Platform overview and key metrics"
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          title="Total Users"
          value={loading ? '—' : (stats?.totalUsers ?? 0).toLocaleString()}
          icon={Users}
          colorScheme="indigo"
        />
        <StatsCard
          title="Total Agencies"
          value={loading ? '—' : (stats?.totalAgencies ?? 0).toLocaleString()}
          icon={Building2}
          colorScheme="info"
        />
        <StatsCard
          title="Total Bookings"
          value={loading ? '—' : (stats?.totalBookings ?? 0).toLocaleString()}
          icon={Calendar}
          colorScheme="warning"
        />
        <StatsCard
          title="Total Revenue"
          description="All completed payments"
          value={loading ? '—' : formatCurrency(stats?.totalRevenue ?? 0, currency)}
          icon={Banknote}
          colorScheme="success"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AreaChart
          data={loading ? [] : userGrowthSeries}
          dataKey="users"
          xKey="month"
          title="User Growth"
          note={`New sign-ups per month. ${monthNow} is the month so far, so it may be lower than a full month.`}
          color="#1636ae"
        />
        <RevenueChart
          data={loading ? [] : revenueChart}
          title="Monthly Revenue"
          note={`Monthly totals of completed payments. ${monthNow} is the month so far.`}
          currency={currency}
        />
      </div>

      {/* Tables Row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Pending Verifications */}
        <Card>
          <CardHeader>
            <h2 className="font-display text-base font-bold text-slate-900">Pending Verifications</h2>
            {pendingVerifications.length > 0 && (
              <Badge variant="warning">{pendingVerifications.length}</Badge>
            )}
          </CardHeader>
          <CardBody className="p-0">
            {loading ? (
              <div className="divide-y divide-slate-100">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-4 px-4 py-3.5 animate-pulse motion-reduce:animate-none">
                    <div className="w-8 h-8 rounded-full bg-slate-200 flex-shrink-0" />
                    <div className="flex-1 space-y-1.5">
                      <div className="h-3.5 bg-slate-200 rounded w-1/2" />
                      <div className="h-3 bg-slate-100 rounded w-1/3" />
                    </div>
                    <div className="h-7 w-16 bg-slate-100 rounded" />
                  </div>
                ))}
              </div>
            ) : pendingVerifications.length === 0 ? (
              <div className="py-12 text-center">
                <CheckCircle2 className="w-10 h-10 text-success-600 mx-auto mb-2" aria-hidden="true" />
                <p className="text-sm text-slate-700">All agencies are verified.</p>
              </div>
            ) : (
              <div className="overflow-x-auto" role="region" aria-label="Pending agency verifications" tabIndex={0}>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-left">
                      <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Agency</th>
                      <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Owner</th>
                      <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Joined</th>
                      <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {pendingVerifications.map((agency) => (
                      <tr key={agency.id} className="hover:bg-indigo-50/60 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <SafeImage src={agency.logo} alt={agency.name} className="w-8 h-8 rounded-lg object-cover border border-slate-200 flex-shrink-0" fallback={<><div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center flex-shrink-0">
                                <Building2 className="w-4 h-4 text-indigo-700" aria-hidden="true" />
                              </div></>} />
                            <span className="font-medium text-slate-800 truncate max-w-[160px]">
                              {agency.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-slate-600 text-xs">
                          {agency.email ?? '—'}
                        </td>
                        <td className="px-4 py-3 text-slate-500 whitespace-nowrap text-xs">
                          {formatDate(agency.createdAt)}
                        </td>
                        <td className="px-4 py-3">
                          <Button
                            size="sm"
                            variant="success"
                            onClick={() => handleVerify(agency.id)}
                            leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
                          >
                            Verify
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

        {/* Recent Bookings */}
        <Card>
          <CardHeader>
            <h2 className="font-display text-base font-bold text-slate-900">Recent Bookings</h2>
            <Badge variant="indigo">{recentBookings.length}</Badge>
          </CardHeader>
          <CardBody className="p-0">
            {loading ? (
              <div className="divide-y divide-slate-100">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-4 px-4 py-3.5 animate-pulse motion-reduce:animate-none">
                    <div className="flex-1 space-y-1.5">
                      <div className="h-3.5 bg-slate-200 rounded w-2/3" />
                      <div className="h-3 bg-slate-100 rounded w-1/3" />
                    </div>
                    <div className="h-6 w-20 bg-slate-100 rounded-full" />
                  </div>
                ))}
              </div>
            ) : recentBookings.length === 0 ? (
              <div className="py-12 text-center">
                <Calendar className="w-10 h-10 text-slate-600 mx-auto mb-2" aria-hidden="true" />
                <p className="text-sm text-slate-700">No bookings yet.</p>
              </div>
            ) : (
              <div className="overflow-x-auto" role="region" aria-label="Recent bookings" tabIndex={0}>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-left">
                      <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">#</th>
                      <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Service</th>
                      <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Client</th>
                      <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Status</th>
                      <th scope="col" className="px-4 py-3 text-right font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {recentBookings.slice(0, 10).map((booking) => (
                      <tr key={booking.id} className="hover:bg-indigo-50/60 transition-colors">
                        <td className="px-4 py-3 text-slate-500 font-code text-xs">
                          {booking.bookingNumber}
                        </td>
                        <td className="px-4 py-3 text-slate-700 truncate max-w-[120px]">
                          {booking.service?.title ?? '—'}
                        </td>
                        <td className="px-4 py-3 text-slate-600 text-xs">
                          {booking.user?.name ?? '—'}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={booking.status} />
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-slate-900 whitespace-nowrap tabular">
                          {formatCurrency(booking.totalAmount, booking.currency)}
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
    </div>
  )
}
