import { useState } from 'react'
import { useApi } from '@/hooks/useApi'
import { usePagination } from '@/hooks/usePagination'
import { useDebounce } from '@/hooks/useDebounce'
import { getAgencyBookings } from '@/api/agency.api'
import { Avatar } from '@/components/ui/Avatar'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Skeleton } from '@/components/ui/Skeleton'
import { Pagination } from '@/components/ui/Pagination'
import { PageHeader } from '@/components/admin/PageHeader'
import { formatDate, formatCurrency } from '@/lib/utils'
import { Users, Search } from 'lucide-react'
import type { Booking } from '@/types'

interface ClientSummary {
  userId: number
  name: string
  email: string
  avatar?: string
  totalBookings: number
  lastBooking: string
  totalSpent: number
}

function buildClientList(bookings: Booking[]): ClientSummary[] {
  const map = new Map<number, ClientSummary>()
  for (const b of bookings) {
    if (!b.user) continue
    const existing = map.get(b.userId)
    if (existing) {
      existing.totalBookings += 1
      existing.totalSpent += Number(b.totalAmount)
      if (new Date(b.createdAt) > new Date(existing.lastBooking)) {
        existing.lastBooking = b.createdAt
      }
    } else {
      map.set(b.userId, {
        userId: b.userId,
        name: b.user.name,
        email: b.user.email,
        avatar: b.user.avatar,
        totalBookings: 1,
        lastBooking: b.createdAt,
        totalSpent: Number(b.totalAmount),
      })
    }
  }
  return Array.from(map.values()).sort((a, b) => b.totalBookings - a.totalBookings)
}

export default function AgencyClients() {
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search)
  const { page, setPage, limit } = usePagination()

  const { data, loading } = useApi(
    () => getAgencyBookings({ limit: 200 }),
    { immediate: true }
  )

  const allClients = data ? buildClientList((data as any).data ?? []) : []
  const filtered = allClients.filter(
    c =>
      c.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      c.email.toLowerCase().includes(debouncedSearch.toLowerCase())
  )
  const totalPages = Math.ceil(filtered.length / limit)
  const paginated = filtered.slice((page - 1) * limit, page * limit)

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Clients"
        description="Everyone who has booked your services"
      />

      <div className="max-w-sm">
        <Input
          placeholder="Search by name or email..."
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1) }}
          leftIcon={<Search className="h-4 w-4 text-slate-400" />}
        />
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3 mb-4">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="flex-1">
                    <Skeleton className="h-4 w-32 mb-2" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </div>
                <Skeleton className="h-3 w-full mb-2" />
                <Skeleton className="h-3 w-2/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : paginated.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No clients yet"
          description="Clients will appear here once they book your services."
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {paginated.map(client => (
              <Card key={client.userId} className="hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3 mb-4">
                    <Avatar src={client.avatar} name={client.name} size="md" />
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 truncate">{client.name}</p>
                      <p className="text-xs text-slate-500 truncate">{client.email}</p>
                    </div>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Total Bookings</span>
                      <Badge variant="default">{client.totalBookings}</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Total Spent</span>
                      <span className="font-semibold text-slate-900">{formatCurrency(client.totalSpent)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Last Booking</span>
                      <span className="text-slate-700">{formatDate(client.lastBooking)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {totalPages > 1 && (
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          )}
        </>
      )}
    </div>
  )
}
