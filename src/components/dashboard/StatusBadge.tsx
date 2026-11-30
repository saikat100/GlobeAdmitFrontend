import { Check, Clock, Plane, Ban, RotateCcw, X, Luggage } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { BookingStatus } from '@/types'

// Booking status in baggage-stage vocabulary. The stored status value is unchanged;
// each stage has its own icon and shape, so colour is never the only signal.
const statusConfig: Record<BookingStatus, { label: string; cls: string; Icon: React.ElementType }> = {
  PENDING: { label: 'Pending', cls: 'bg-purple-100 text-purple-900', Icon: Clock },
  CONFIRMED: { label: 'Confirmed', cls: 'bg-indigo-100 text-indigo-900', Icon: Luggage },
  IN_PROGRESS: { label: 'In Progress', cls: 'bg-indigo-700 text-white', Icon: Plane },
  COMPLETED: { label: 'Completed', cls: 'bg-emerald-100 text-emerald-900', Icon: Check },
  CANCELLED: { label: 'Cancelled', cls: 'bg-red-100 text-red-900', Icon: X },
  REJECTED: { label: 'Rejected', cls: 'bg-slate-200 text-slate-800', Icon: Ban },
  REFUNDED: { label: 'Refunded', cls: 'bg-slate-100 text-slate-800 ring-1 ring-inset ring-slate-300', Icon: RotateCcw },
}

export function StatusBadge({ status }: { status: BookingStatus }) {
  const config = statusConfig[status]
  if (!config) return <span className="stage bg-slate-100 text-slate-800">{String(status)}</span>
  const { Icon } = config
  return (
    <span className={cn('stage', config.cls)}>
      <Icon className="h-3 w-3" aria-hidden="true" />
      {config.label}
    </span>
  )
}
