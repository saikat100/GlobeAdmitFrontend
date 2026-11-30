import { useMemo } from 'react'
import {
  Users,
  Building2,
  Calendar,
  DollarSign,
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
import { formatDate, formatCurrency } from '@/lib/utils'
import type { Agency, Booking } from '@/types'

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
  const userGrowth = data?.userGrowth ?? []
  const revenueChart = data?.revenueChart ?? []
  const pendingVerifications = data?.pendingVerifications ?? []
  const recentBookings = data?.recentBookings ?? []

  return (
    <div className="space-y-8">
      <PageHeader
        title="Admin Dashboard"
        description="Platform overview and key metrics"
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Users"
          value={loading ? '—' : (stats?.totalUsers ?? 0).toLocaleString()}
          icon={Users}
          colorScheme="indigo"
          trend="up"
          change={12}
        />
        <StatsCard
          title="Total Agencies"
          value={loading ? '—' : (stats?.totalAgencies ?? 0).toLocaleString()}
          icon={Building2}
          colorScheme="cyan"
          trend="up"
          change={8}
        />
        <StatsCard
          title="Total Bookings"
          value={loading ? '—' : (stats?.totalBookings ?? 0).toLocaleString()}
          icon={Calendar}
          colorScheme="amber"
          trend="up"
          change={5}
        />
        <StatsCard
          title="Total Revenue"
          value={loading ? '—' : formatCurrency(stats?.totalRevenue ?? 0)}
          icon={DollarSign}
          colorScheme="emerald"
          trend="up"
          change={18}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AreaChart
          data={loading ? [] : userGrowth}
          dataKey="users"
          xKey="month"
          title="User Growth"
          color="#1636ae"
        />
        <RevenueChart
          data={loading ? [] : revenueChart}
          title="Monthly Revenue"
        />
      </div>

      {/* Tables Row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Pending Verifications */}
        <Card>
          <CardHeader>
            <h2 className="text-base font-semibold text-slate-900">Pending Verifications</h2>
            {pendingVerifications.length > 0 && (
              <Badge variant="warning">{pendingVerifications.length}</Badge>
            )}
          </CardHeader>
          <CardBody className="p-0">
            {loading ? (
              <div className="divide-y divide-slate-100">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-4 px-5 py-3.5 animate-pulse">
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
                <CheckCircle2 className="w-10 h-10 text-emerald-300 mx-auto mb-2" />
                <p className="text-sm text-slate-500">All agencies are verified.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-left">
                      <th className="px-5 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">Agency</th>
                      <th className="px-5 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">Owner</th>
                      <th className="px-5 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">Joined</th>
                      <th className="px-5 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {pendingVerifications.map((agency) => (
                      <tr key={agency.id} className="hover:bg-amber-50/50 transition-colors">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2.5">
                            {agency.logo ? (
                              <img
                                src={agency.logo}
                                alt={agency.name}
                                className="w-8 h-8 rounded-lg object-cover border border-slate-200 flex-shrink-0"
                              />
                            ) : (
                              <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0">
                                <Building2 className="w-4 h-4 text-amber-600" />
                              </div>
                            )}
                            <span className="font-medium text-slate-800 truncate max-w-[120px]">
                              {agency.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-5 py-3 text-slate-600 text-xs">
                          {agency.email ?? '—'}
                        </td>
                        <td className="px-5 py-3 text-slate-500 whitespace-nowrap text-xs">
                          {formatDate(agency.createdAt)}
                        </td>
                        <td className="px-5 py-3">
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
            <h2 className="text-base font-semibold text-slate-900">Recent Bookings</h2>
            <Badge variant="indigo">{recentBookings.length}</Badge>
          </CardHeader>
          <CardBody className="p-0">
            {loading ? (
              <div className="divide-y divide-slate-100">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-4 px-5 py-3.5 animate-pulse">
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
                <Calendar className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <p className="text-sm text-slate-500">No bookings yet.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-left">
                      <th className="px-5 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">#</th>
                      <th className="px-5 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">Service</th>
                      <th className="px-5 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">Client</th>
                      <th className="px-5 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                      <th className="px-5 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {recentBookings.slice(0, 10).map((booking) => (
                      <tr key={booking.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-5 py-3 text-slate-500 text-xs font-mono">
                          {booking.bookingNumber}
                        </td>
                        <td className="px-5 py-3 text-slate-700 truncate max-w-[120px]">
                          {booking.service?.title ?? '—'}
                        </td>
                        <td className="px-5 py-3 text-slate-600 text-xs">
                          {booking.user?.name ?? '—'}
                        </td>
                        <td className="px-5 py-3">
                          <StatusBadge status={booking.status} />
                        </td>
                        <td className="px-5 py-3 font-semibold text-slate-900 whitespace-nowrap">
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
