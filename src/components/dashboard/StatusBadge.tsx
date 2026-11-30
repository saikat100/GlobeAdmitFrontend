import { Badge } from '@/components/ui/Badge'
import type { BookingStatus } from '@/types'

const statusConfig: Record<BookingStatus, { variant: string; label: string }> = {
  PENDING: { variant: 'warning', label: 'Pending' },
  CONFIRMED: { variant: 'info', label: 'Confirmed' },
  IN_PROGRESS: { variant: 'default', label: 'In Progress' },
  COMPLETED: { variant: 'success', label: 'Completed' },
  CANCELLED: { variant: 'danger', label: 'Cancelled' },
  REJECTED: { variant: 'secondary', label: 'Rejected' },
  REFUNDED: { variant: 'info', label: 'Refunded' },
}

export function StatusBadge({ status }: { status: BookingStatus }) {
  const config = statusConfig[status]
  return <Badge variant={config.variant as any}>{config.label}</Badge>
}
