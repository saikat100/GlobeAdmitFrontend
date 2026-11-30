import { Eye, XCircle, Calendar, Building2, Hash } from 'lucide-react'
import type { Booking } from '@/types'
import { BookingStatus } from '@/types'
import { StatusBadge } from '@/components/dashboard/StatusBadge'
import { Button } from '@/components/ui/Button'
import { formatCurrency, formatDate } from '@/lib/utils'

interface BookingCardProps {
  booking: Booking
  onCancel?: (id: number) => void
  onView?: (id: number) => void
}

export function BookingCard({ booking, onCancel, onView }: BookingCardProps) {
  const { id, service, agency, bookingNumber, status, totalAmount, currency, scheduledDate } =
    booking

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-card p-5 flex flex-col sm:flex-row sm:items-start gap-4">
      {/* Left section */}
      <div className="flex-1 min-w-0 flex flex-col gap-2">
        {/* Service title */}
        <p className="font-display font-display text-xl font-bold text-slate-900 tabular leading-tight truncate">
          {service?.title ?? 'Unknown Service'}
        </p>

        {/* Agency name */}
        <div className="flex items-center gap-1.5 text-sm text-slate-600">
          <Building2 className="w-3.5 h-3.5 flex-shrink-0" />
          <span className="truncate">{agency?.name ?? 'Unknown Agency'}</span>
        </div>

        {/* Booking number */}
        <div className="flex items-center gap-1.5 text-sm text-slate-600">
          <Hash className="w-3.5 h-3.5 flex-shrink-0" />
          <span className="font-code">{bookingNumber}</span>
        </div>

        {/* Date */}
        {scheduledDate && (
          <div className="flex items-center gap-1.5 text-sm text-slate-600">
            <Calendar className="w-3.5 h-3.5 flex-shrink-0" />
            <span>{formatDate(scheduledDate)}</span>
          </div>
        )}
      </div>

      {/* Right section */}
      <div className="flex flex-col items-start sm:items-end gap-3 flex-shrink-0">
        {/* Status */}
        <StatusBadge status={status} />

        {/* Amount */}
        <p className="font-display text-xl font-bold text-slate-900 tabular">
          {formatCurrency(totalAmount, currency)}
        </p>

        {/* Action buttons */}
        <div className="flex items-center gap-2">
          {status === 'PENDING' && onCancel && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onCancel(id)}
              className="text-red-700 hover:text-red-700 hover:bg-red-50"
              leftIcon={<XCircle className="w-3.5 h-3.5" />}
            >
              Cancel
            </Button>
          )}
          {onView && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onView(id)}
              leftIcon={<Eye className="w-3.5 h-3.5" />}
            >
              View Details
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
