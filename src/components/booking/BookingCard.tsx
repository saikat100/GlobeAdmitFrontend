import { Eye, XCircle, Calendar, ArrowRight } from 'lucide-react'
import type { Booking } from '@/types'
import { StatusBadge } from '@/components/dashboard/StatusBadge'
import { Button } from '@/components/ui/Button'
import { formatCurrency, formatDate, categoryCode } from '@/lib/utils'
import { initialsOf } from '@/components/brand/Placeholders'

interface BookingCardProps {
  booking: Booking
  onCancel?: (id: number) => void
  onView?: (id: number) => void
}

export function BookingCard({ booking, onCancel, onView }: BookingCardProps) {
  const { id, service, agency, bookingNumber, status, totalAmount, currency, scheduledDate } = booking
  // The category's routing code when known; otherwise the agency's initials. Never a generic filler.
  const chip = service?.category ? categoryCode(service.category) : initialsOf(agency?.name)

  return (
    <article
      className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-card sm:flex-row sm:items-center sm:p-5"
      aria-label={`Booking ${bookingNumber}`}
    >
      <div className="flex min-w-0 flex-1 items-start gap-4">
        <span
          className="font-code flex h-10 w-12 flex-shrink-0 items-center justify-center rounded-sm bg-indigo-700 text-sm text-white sm:h-12 sm:w-14"
          aria-hidden="true"
        >
          {chip}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-code text-xs text-slate-700">{bookingNumber}</span>
            <StatusBadge status={status} />
          </div>
          <h3 className="mt-1.5 truncate font-display text-lg font-bold leading-tight text-slate-950">
            {service?.title ?? 'Unknown service'}
          </h3>
          <p className="mt-0.5 truncate text-sm text-slate-600">{agency?.name ?? 'Unknown agency'}</p>
          {scheduledDate && (
            <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
              <Calendar className="h-3.5 w-3.5 flex-shrink-0" aria-hidden="true" />
              <span>Scheduled {formatDate(scheduledDate)}</span>
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-shrink-0 flex-row items-center justify-between gap-4 border-t border-dashed border-slate-300 pt-3 sm:flex-col sm:items-end sm:justify-center sm:border-0 sm:pt-0">
        <p className="font-display text-xl font-extrabold leading-none text-slate-950 tabular">
          {formatCurrency(totalAmount, currency)}
        </p>
        <div className="flex items-center gap-2">
          {status === 'PENDING' && onCancel && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onCancel(id)}
              className="text-danger-700 hover:bg-danger-50 hover:text-danger-800"
              leftIcon={<XCircle className="h-3.5 w-3.5" />}
              aria-label={`Cancel booking ${bookingNumber}`}
            >
              Cancel
            </Button>
          )}
          {onView && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onView(id)}
              leftIcon={<Eye className="h-3.5 w-3.5" />}
              rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
              aria-label={`View booking ${bookingNumber}`}
            >
              View
            </Button>
          )}
        </div>
      </div>
    </article>
  )
}
