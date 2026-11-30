import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Clock, CheckCircle, Wallet, ArrowRight, FileText, MessageSquare } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useApi } from '@/hooks/useApi'
import { StatsCard } from '@/components/dashboard/StatsCard'
import { BookingCard } from '@/components/booking/BookingCard'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { buttonVariants } from '@/components/ui/Button'
import { getBookings } from '@/api/booking.api'
import type { Booking } from '@/types'
import { formatCurrency, formatDate, cn } from '@/lib/utils'
import { useNavigate } from 'react-router-dom'

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const { data: bookingsResp, loading } = useApi<{ data: Booking[]; meta: { total: number } }>(
    () => getBookings({ page: 1, limit: 100 }),
    { immediate: true }
  )

  const stats = useMemo(() => {
    const list: Booking[] = bookingsResp?.data ?? []
    const completed = list.filter((b) => b.status === 'COMPLETED')
    const spent: Record<string, number> = {}
    completed.forEach((b) => {
      const c = (b.currency || 'USD').toUpperCase()
      spent[c] = (spent[c] ?? 0) + Number(b.totalAmount ?? 0)
    })
    const entries = Object.entries(spent).sort((a, b) => b[1] - a[1])
    return {
      total: list.length,
      pending: list.filter((b) => b.status === 'PENDING').length,
      active: list.filter((b) => b.status === 'CONFIRMED' || b.status === 'IN_PROGRESS').length,
      completed: completed.length,
      spent: entries,
      list,
    }
  }, [bookingsResp])

  const recentBookings = useMemo(
    () =>
      [...stats.list]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5),
    [stats.list]
  )

  const latest = recentBookings[0]
  const nextStep =
    stats.total === 0
      ? { text: 'Find a verified agency and book your first service.', to: '/services', label: 'Browse services' }
      : stats.active
        ? { text: `Pick up where you left off. ${stats.active} booking${stats.active === 1 ? ' is' : 's are'} with an agency now: check messages and documents.`, to: '/dashboard/messages', label: 'Open messages' }
        : stats.pending
          ? { text: `Pick up where you left off. ${stats.pending} booking${stats.pending === 1 ? ' is' : 's are'} waiting for the agency to confirm.`, to: '/dashboard/bookings', label: 'View bookings' }
          : { text: `Pick up where you left off. Your latest booking is ${latest?.bookingNumber ?? ''}.`, to: latest ? `/dashboard/bookings/${latest.id}` : '/dashboard/bookings', label: 'Open latest booking' }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="op-title text-3xl text-slate-950 sm:text-4xl">
            Welcome back, {user?.name ?? 'there'}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{formatDate(new Date().toISOString())}</p>
        </div>
        {!loading && (
          <div className="flex flex-col gap-2 sm:max-w-md sm:items-end sm:text-right">
            <p className="text-sm text-slate-700">{nextStep.text}</p>
            <Link to={nextStep.to} className={cn(buttonVariants({ size: 'md' }), 'self-start sm:self-end')}>
              {nextStep.label}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>

      <section aria-label="Booking summary" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard title="Total bookings" value={loading ? '-' : stats.total} icon={BookOpen} colorScheme="indigo" />
        <StatsCard title="Pending" value={loading ? '-' : stats.pending} icon={Clock} colorScheme="warning" />
        <StatsCard title="Completed" value={loading ? '-' : stats.completed} icon={CheckCircle} colorScheme="success" />
        <StatsCard
          title="Total spent"
          value={loading ? '-' : stats.spent.length ? formatCurrency(stats.spent[0][1], stats.spent[0][0]) : formatCurrency(0, 'BDT')}
          description={
            stats.spent.length > 1
              ? `Also ${stats.spent.slice(1).map(([c, v]) => formatCurrency(v, c)).join(', ')}`
              : 'Completed bookings only'
          }
          icon={Wallet}
          colorScheme="info"
        />
      </section>

      <Card>
        <CardHeader>
          <h2 className="font-display text-base font-bold text-slate-900">Recent bookings</h2>
          <Link to="/dashboard/bookings" className="touch-link flex items-center gap-1 text-sm font-semibold text-indigo-700 hover:text-indigo-800">
            View all <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </CardHeader>
        <CardBody className="p-0">
          {loading ? (
            <div className="divide-y divide-slate-100" role="status" aria-label="Loading bookings">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex gap-4 p-5">
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="h-3 w-1/4" />
                  </div>
                  <Skeleton className="h-6 w-20" />
                </div>
              ))}
            </div>
          ) : recentBookings.length === 0 ? (
            <EmptyState
              className="m-4"
              icon={BookOpen}
              title="No bookings yet"
              description="When you book a service it appears here with its status, documents and chat."
              action={{ label: 'Browse services', onClick: () => navigate('/services') }}
            />
          ) : (
            <ul className="space-y-3 p-4">
              {recentBookings.map((booking) => (
                <li key={booking.id}>
                  <BookingCard booking={booking} onView={(id) => navigate(`/dashboard/bookings/${id}`)} />
                </li>
              ))}
            </ul>
          )}
        </CardBody>
      </Card>

      <nav aria-label="Shortcuts" className="flex flex-wrap gap-3">
        <Link to="/dashboard/documents" className={buttonVariants({ variant: 'outline', size: 'md' })}>
          <FileText className="h-4 w-4" aria-hidden="true" /> Documents
        </Link>
        <Link to="/dashboard/messages" className={buttonVariants({ variant: 'outline', size: 'md' })}>
          <MessageSquare className="h-4 w-4" aria-hidden="true" /> Messages
        </Link>
      </nav>
    </div>
  )
}
