import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  BookOpen,
  Clock,
  CheckCircle,
  DollarSign,
  ArrowRight,
  Calendar,
  User as UserIcon,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useApi } from '@/hooks/useApi'
import { StatsCard } from '@/components/dashboard/StatsCard'
import { BookingCard } from '@/components/booking/BookingCard'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'
import { getBookings } from '@/api/booking.api'
import type { Booking } from '@/types'
import { BookingStatus } from '@/types'
import { formatDate } from '@/lib/utils'
import { cn } from '@/lib/utils'

interface DashboardData {
  bookings: Booking[]
  total: number
  pending: number
  completed: number
  totalSpent: number
}

function computeDashboard(bookings: Booking[]): DashboardData {
  const total = bookings.length
  const pending = bookings.filter((b) => b.status === 'PENDING').length
  const completed = bookings.filter((b) => b.status === 'COMPLETED').length
  const totalSpent = bookings
    .filter((b) => b.status === 'COMPLETED')
    .reduce((sum, b) => sum + (b.totalAmount ?? 0), 0)
  return { bookings, total, pending, completed, totalSpent }
}

const quickActions = [
  {
    label: 'Book a Service',
    description: 'Browse and book from our service catalog',
    href: '/services',
    icon: BookOpen,
    color: 'indigo',
  },
  {
    label: 'View All Bookings',
    description: 'Track the status of all your bookings',
    href: '/dashboard/bookings',
    icon: Calendar,
    color: 'emerald',
  },
  {
    label: 'My Profile',
    description: 'Update your personal information',
    href: '/dashboard/profile',
    icon: UserIcon,
    color: 'amber',
  },
]

const colorClassMap: Record<string, string> = {
  indigo: 'bg-indigo-50 text-indigo-600 group-hover:bg-indigo-100',
  emerald: 'bg-emerald-50 text-emerald-600 group-hover:bg-emerald-100',
  amber: 'bg-amber-50 text-amber-600 group-hover:bg-amber-100',
}

export default function Dashboard() {
  const { user } = useAuth()

  const { data: bookingsResp, loading } = useApi<{ data: Booking[]; meta: { total: number } }>(
    () => getBookings({ page: 1, limit: 100 }),
    { immediate: true }
  )

  const dashboard = useMemo<DashboardData>(() => {
    const list: Booking[] = bookingsResp?.data ?? []
    return computeDashboard(list)
  }, [bookingsResp])

  const recentBookings = useMemo(
    () => [...(bookingsResp?.data ?? [])].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ).slice(0, 5),
    [bookingsResp]
  )

  return (
    <div className="space-y-8">
      {/* Welcome row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Welcome back, {user?.name ?? 'User'} 👋
          </h1>
          <p className="text-sm text-slate-500 mt-1">{formatDate(new Date().toISOString())}</p>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Bookings"
          value={loading ? '—' : dashboard.total}
          icon={BookOpen}
          colorScheme="indigo"
        />
        <StatsCard
          title="Pending"
          value={loading ? '—' : dashboard.pending}
          icon={Clock}
          colorScheme="amber"
        />
        <StatsCard
          title="Completed"
          value={loading ? '—' : dashboard.completed}
          icon={CheckCircle}
          colorScheme="emerald"
        />
        <StatsCard
          title="Total Spent"
          value={
            loading
              ? '—'
              : new Intl.NumberFormat('en-US', {
                  style: 'currency',
                  currency: 'USD',
                  maximumFractionDigits: 0,
                }).format(dashboard.totalSpent)
          }
          icon={DollarSign}
          colorScheme="cyan"
        />
      </div>

      {/* Recent Bookings */}
      <Card>
        <CardHeader>
          <h2 className="text-base font-semibold text-slate-900">Recent Bookings</h2>
          <Link
            to="/dashboard/bookings"
            className="text-sm text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1"
          >
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </CardHeader>
        <CardBody className="p-0">
          {loading ? (
            <div className="flex flex-col divide-y divide-slate-100">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="p-5 animate-pulse flex gap-4">
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-slate-200 rounded w-1/3" />
                    <div className="h-3 bg-slate-100 rounded w-1/4" />
                  </div>
                  <div className="h-6 w-20 bg-slate-100 rounded-full" />
                </div>
              ))}
            </div>
          ) : recentBookings.length === 0 ? (
            <div className="p-10 text-center">
              <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 text-sm">No bookings yet.</p>
              <Link
                to="/services"
                className="mt-3 inline-block text-sm text-indigo-600 hover:text-indigo-700 font-medium"
              >
                Browse services
              </Link>
            </div>
          ) : (
            <div className="flex flex-col divide-y divide-slate-100">
              {recentBookings.map((booking) => (
                <div key={booking.id} className="p-4">
                  <BookingCard booking={booking} />
                </div>
              ))}
            </div>
          )}
        </CardBody>
      </Card>

      {/* Quick Actions */}
      <div>
        <h2 className="text-base font-semibold text-slate-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {quickActions.map((action) => (
            <Link
              key={action.href}
              to={action.href}
              className="group bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex items-start gap-4 hover:border-indigo-200 hover:shadow-md transition-all duration-200"
            >
              <div
                className={cn(
                  'w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors duration-200',
                  colorClassMap[action.color]
                )}
              >
                <action.icon className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-900">{action.label}</p>
                <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{action.description}</p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-500 mt-0.5 transition-colors flex-shrink-0" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
