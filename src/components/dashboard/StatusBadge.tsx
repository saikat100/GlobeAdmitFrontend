import { Check, Clock, Plane, Ban, RotateCcw, X, Luggage } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { BookingStatus } from '@/types'

// Booking status in baggage-stage vocabulary. The stored status value is unchanged;
// each stage has its own icon and shape, so colour is never the only signal.
const statusConfig: Record<BookingStatus, { label: string; cls: string; Icon: React.ElementType }> = {
  PENDING: { label: 'Pending', cls: 'bg-warning-100 text-warning-900', Icon: Clock },
  CONFIRMED: { label: 'Confirmed', cls: 'bg-indigo-100 text-indigo-900', Icon: Luggage },
  IN_PROGRESS: { label: 'In progress', cls: 'bg-indigo-700 text-white', Icon: Plane },
  COMPLETED: { label: 'Completed', cls: 'bg-success-100 text-success-900', Icon: Check },
  CANCELLED: { label: 'Cancelled', cls: 'bg-danger-100 text-danger-900', Icon: X },
  REJECTED: { label: 'Rejected', cls: 'bg-slate-200 text-slate-900', Icon: Ban },
  REFUNDED: { label: 'Refunded', cls: 'bg-slate-100 text-slate-900 ring-1 ring-inset ring-slate-300', Icon: RotateCcw },
}

export function StatusBadge({ status }: { status: BookingStatus }) {
  const config = statusConfig[status]
  if (!config) return <span className="stage bg-slate-100 text-slate-900">{String(status)}</span>
  const { Icon } = config
  return (
    <span className={cn('stage whitespace-nowrap', config.cls)}>
      <Icon className="h-3 w-3" aria-hidden="true" />
      {config.label}
    </span>
  )
}
