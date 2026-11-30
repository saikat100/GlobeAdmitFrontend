import { useState } from 'react'
import { useApi } from '@/hooks/useApi'
import { usePagination } from '@/hooks/usePagination'
import { useDebounce } from '@/hooks/useDebounce'
import { getAgencyBookings } from '@/api/agency.api'
import { Avatar } from '@/components/ui/Avatar'
import { Input } from '@/components/ui/Input'
import { EmptyState } from '@/components/ui/EmptyState'
import { Pagination } from '@/components/ui/Pagination'
import { PageHeader } from '@/components/admin/PageHeader'
import { formatDate, formatCurrency } from '@/lib/utils'
import { Users, Search } from 'lucide-react'
import type { Booking } from '@/types'
import { TableRegion, RowSkeleton, thCls, thRight, tdCls, tdRight } from './parts'

interface ClientSummary {
  userId: number
  name: string
  email: string
  avatar?: string
  totalBookings: number
  lastBooking: string
  /** Spend per currency, so mixed-currency students are never summed together. */
  spent: Record<string, number>
}

function buildClientList(bookings: Booking[]): ClientSummary[] {
  const map = new Map<number, ClientSummary>()
  for (const b of bookings) {
    if (!b.user) continue
    const cur = b.currency || 'USD'
    const amount = Number(b.totalAmount) || 0
    const existing = map.get(b.userId)
    if (existing) {
      existing.totalBookings += 1
      existing.spent[cur] = (existing.spent[cur] ?? 0) + amount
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
        spent: { [cur]: amount },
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
  const q = debouncedSearch.toLowerCase()
  const filtered = allClients.filter(
    (c) => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)
  )
  const totalPages = Math.ceil(filtered.length / limit)
  const paginated = filtered.slice((page - 1) * limit, page * limit)

  return (
    <div className="space-y-6">
      <PageHeader title="Students" description="Everyone who has booked your services" />

      <div className="max-w-sm">
        <Input
          label="Search students"
          type="search"
          placeholder="Name or email"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          leftIcon={<Search className="h-4 w-4" aria-hidden="true" />}
        />
      </div>

      {loading ? (
        <RowSkeleton rows={6} />
      ) : paginated.length === 0 ? (
        <EmptyState
          icon={Users}
          title={debouncedSearch ? 'No matching students' : 'No students yet'}
          description={
            debouncedSearch
              ? 'Try a different name or email.'
              : 'Students will appear here once they book your services.'
          }
        />
      ) : (
        <>
          <TableRegion label="Students">
            <table className="stack-table w-full min-w-[680px]">
              <thead>
                <tr>
                  <th scope="col" className={thCls}>Student</th>
                  <th scope="col" className={thRight}>Bookings</th>
                  <th scope="col" className={thRight}>Total spent</th>
                  <th scope="col" className={thCls}>Last booking</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginated.map((client) => (
                  <tr key={client.userId} className="hover:bg-slate-50">
                    <td data-label="Student" className={tdCls}>
                      <div className="flex items-center gap-3">
                        <Avatar src={client.avatar} name={client.name} size="md" />
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-slate-950">{client.name}</p>
                          <p className="truncate text-xs text-slate-600">{client.email}</p>
                        </div>
                      </div>
                    </td>
                    <td data-label="Bookings" className={`${tdCls} text-right tabular font-semibold text-slate-950`}>{client.totalBookings}</td>
                    <td data-label="Total spent" className={tdRight}>
                      {Object.entries(client.spent).map(([cur, amt]) => (
                        <span key={cur} className="block">{formatCurrency(amt, cur)}</span>
                      ))}
                    </td>
                    <td data-label="Last booking" className={`${tdCls} whitespace-nowrap`}>{formatDate(client.lastBooking)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableRegion>

          <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  )
}
