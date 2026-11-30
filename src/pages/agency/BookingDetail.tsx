import { useRef, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  ArrowLeft,
  FileText,
  Upload,
  Mail,
  Phone,
  Check,
  Clock,
  CheckCircle,
  PlayCircle,
  Flag,
} from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { StatusBadge } from '@/components/dashboard/StatusBadge'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { Avatar } from '@/components/ui/Avatar'
import { EmptyState } from '@/components/ui/EmptyState'
import { Section, Row } from './parts'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { getBookingById, updateBookingStatus } from '@/api/booking.api'
import type { Booking, BookingDocument } from '@/types'
import { BookingStatus, PaymentStatus } from '@/types'
import { formatDate, formatCurrency, cn } from '@/lib/utils'
import { uploadBookingDocument } from '@/api/document.api'

// ─── Status Timeline ──────────────────────────────────────────────────────────

const TIMELINE_STEPS = [
  { status: 'PENDING', label: 'Pending', icon: Clock },
  { status: 'CONFIRMED', label: 'Confirmed', icon: Check },
  { status: 'IN_PROGRESS', label: 'In progress', icon: Clock },
  { status: 'COMPLETED', label: 'Completed', icon: Check },
] as const

const STATUS_ORDER: BookingStatus[] = [
  'PENDING',
  'CONFIRMED',
  'IN_PROGRESS',
  'COMPLETED',
]

function getStepIndex(status: BookingStatus): number {
  const idx = STATUS_ORDER.indexOf(status)
  return idx === -1 ? 0 : idx
}

function StatusTimeline({ status }: { status: BookingStatus }) {
  const activeIdx = getStepIndex(status)
  const isStopped = status === 'CANCELLED' || status === 'REJECTED' || status === 'REFUNDED'

  return (
    <div>
      <ol className="grid grid-cols-4 gap-1.5" aria-label="Booking progress">
        {TIMELINE_STEPS.map((step, idx) => {
          const isDone = !isStopped && idx < activeIdx
          const isCurrent = !isStopped && idx === activeIdx
          return (
            <li
              key={step.status}
              aria-current={isCurrent ? 'step' : undefined}
              className="min-w-0"
            >
              <div
                className={cn(
                  'h-2 rounded-sm',
                  isDone ? 'bg-indigo-700' : isCurrent ? 'bg-purple-500' : 'bg-slate-200'
                )}
                aria-hidden="true"
              />
              <p
                className={cn(
                  'mt-2 flex items-center gap-1 text-xs font-semibold leading-tight',
                  isCurrent ? 'text-slate-950' : isDone ? 'text-indigo-800' : 'text-slate-600'
                )}
              >
                {isDone && <Check className="h-3.5 w-3.5 flex-shrink-0" aria-hidden="true" />}
                <span>{step.label}</span>
                <span className="sr-only">{isDone ? ' (done)' : isCurrent ? ' (current)' : ' (upcoming)'}</span>
              </p>
            </li>
          )
        })}
      </ol>
      {isStopped && (
        <p className="mt-3 text-sm font-semibold text-danger-700">
          This booking is {status.toLowerCase()}; no further stages will run.
        </p>
      )}
    </div>
  )
}

// ─── Payment Status Badge ─────────────────────────────────────────────────────

function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const map: Record<PaymentStatus, { variant: any; label: string }> = {
    PENDING: { variant: 'warning', label: 'Pending' },
    PAID: { variant: 'success', label: 'Paid' },
    COMPLETED: { variant: 'success', label: 'Completed' },
    FAILED: { variant: 'danger', label: 'Failed' },
    REFUNDED: { variant: 'info', label: 'Refunded' },
    PARTIALLY_REFUNDED: { variant: 'secondary', label: 'Partial refund' },
  }
  const cfg = map[status]
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>
}

// ─── Status Action Config ─────────────────────────────────────────────────────

interface StatusAction {
  label: string
  nextStatus: BookingStatus
  icon: React.ElementType
  variant: 'default' | 'success' | 'outline'
  confirmTitle: string
  confirmDescription: string
}

const STATUS_ACTIONS: Partial<Record<BookingStatus, StatusAction>> = {
  ['PENDING']: {
    label: 'Confirm booking',
    nextStatus: 'CONFIRMED',
    icon: CheckCircle,
    variant: 'default',
    confirmTitle: 'Confirm booking',
    confirmDescription: 'Are you sure you want to confirm this booking? The student will be notified.',
  },
  ['CONFIRMED']: {
    label: 'Start work',
    nextStatus: 'IN_PROGRESS',
    icon: PlayCircle,
    variant: 'outline',
    confirmTitle: 'Start work',
    confirmDescription: 'Mark this booking as in progress? This indicates work has begun.',
  },
  ['IN_PROGRESS']: {
    label: 'Mark complete',
    nextStatus: 'COMPLETED',
    icon: Flag,
    variant: 'success',
    confirmTitle: 'Complete booking',
    confirmDescription: 'Mark this booking as completed? This action will finalize the booking.',
  },
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function AgencyBookingDetail() {
  const { id } = useParams<{ id: string }>()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploadFile, setUploadFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [actionTarget, setActionTarget] = useState<StatusAction | null>(null)
  const [actioning, setActioning] = useState(false)

  const { data: booking, loading, execute: refetch } = useApi<Booking>(
    () => getBookingById(Number(id)),
    { immediate: true, deps: [id] }
  )

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) setUploadFile(file)
  }

  const handleUpload = async () => {
    if (!uploadFile || !booking) return
    setUploading(true)
    try {
      await uploadBookingDocument(booking.id, uploadFile)
      setUploadFile(null)
      if (fileInputRef.current) fileInputRef.current.value = ''
      refetch()
    } finally {
      setUploading(false)
    }
  }

  const handleStatusAction = async () => {
    if (!actionTarget || !booking) return
    setActioning(true)
    try {
      await updateBookingStatus(booking.id, actionTarget.nextStatus)
      setActionTarget(null)
      refetch()
    } finally {
      setActioning(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6" aria-busy="true" aria-label="Loading booking">
        <div className="h-6 w-32 animate-pulse rounded bg-slate-200 motion-reduce:animate-none" />
        <div className="h-28 animate-pulse rounded-xl bg-slate-200 motion-reduce:animate-none" />
        <div className="grid gap-6 lg:grid-cols-2">
          {[1, 2].map((i) => (
            <div key={i} className="h-64 animate-pulse rounded-xl bg-slate-100 motion-reduce:animate-none" />
          ))}
        </div>
      </div>
    )
  }

  if (!booking) {
    return (
      <EmptyState
        icon={FileText}
        title="Booking not found"
        description="It may have been removed, or it does not belong to your agency."
        action={undefined}
      />
    )
  }

  const { user, service, payment, documents = [] } = booking
  const nextAction = STATUS_ACTIONS[booking.status]

  return (
    <div className="space-y-6">
      <Link
        to="/agency/bookings"
        className="touch-link inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-700 hover:underline underline-offset-4"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to bookings
      </Link>

      {/* Tag header: ref, service, stage, amount */}
      <header className="rounded-xl border border-slate-200 bg-white p-5 shadow-card">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="font-code inline-block rounded-sm bg-indigo-700 px-2 py-0.5 text-xs text-white">
              {booking.bookingNumber}
            </p>
            <h1 className="mt-2 font-display text-2xl font-extrabold leading-tight text-slate-950 sm:text-3xl">
              {service?.title ?? 'Booking'}
            </h1>
          </div>
          <div className="flex flex-col items-start gap-2 sm:items-end">
            <StatusBadge status={booking.status} />
            <p className="font-display text-2xl font-extrabold text-slate-950 tabular">
              {formatCurrency(booking.totalAmount, booking.currency)}
            </p>
          </div>
        </div>
        <div className="mt-5 border-t border-slate-100 pt-5">
          <StatusTimeline status={booking.status} />
        </div>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        {/* Left column */}
        <div className="space-y-6">
          {user && (
            <Section title="Student">
              <div className="flex items-center gap-3">
                <Avatar src={user.avatar} name={user.name} size="lg" />
                <p className="font-semibold text-slate-950">{user.name}</p>
              </div>
              <div className="mt-4 flex flex-col items-start gap-1 text-sm">
                <a
                  href={`mailto:${user.email}`}
                  className="touch-link flex items-center gap-2 break-all text-indigo-700 hover:underline underline-offset-4"
                >
                  <Mail className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                  {user.email}
                </a>
                {user.phone && (
                  <a
                    href={`tel:${user.phone}`}
                    className="touch-link flex items-center gap-2 text-indigo-700 hover:underline underline-offset-4"
                  >
                    <Phone className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                    {user.phone}
                  </a>
                )}
              </div>
            </Section>
          )}

          <Section title="Booking details">
            <dl className="divide-y divide-slate-100">
              {booking.scheduledDate && <Row label="Scheduled">{formatDate(booking.scheduledDate)}</Row>}
              <Row label="Created">{formatDate(booking.createdAt)}</Row>
              <Row label="Priority">
                <Badge
                  variant={
                    booking.priority === 'URGENT' ? 'danger' :
                    booking.priority === 'HIGH' ? 'warning' :
                    booking.priority === 'NORMAL' ? 'info' : 'default'
                  }
                >
                  {booking.priority}
                </Badge>
              </Row>
            </dl>
            {booking.notes && (
              <div className="mt-4 border-t border-slate-100 pt-4">
                <h3 className="font-display text-[11px] font-bold uppercase tracking-wider text-slate-700">Student notes</h3>
                <p className="mt-1 max-w-prose text-sm leading-relaxed text-slate-800">{booking.notes}</p>
              </div>
            )}
            {booking.cancellationReason && (
              <div className="mt-4 border-t border-slate-100 pt-4">
                <h3 className="font-display text-[11px] font-bold uppercase tracking-wider text-slate-700">Cancellation reason</h3>
                <p className="mt-1 max-w-prose text-sm leading-relaxed text-slate-800">{booking.cancellationReason}</p>
              </div>
            )}
          </Section>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {nextAction && (
            <Section title="Next step">
              <p className="mb-4 text-sm text-slate-700">Update the booking stage as work progresses. The student is notified.</p>
              <Button
                variant={nextAction.variant}
                leftIcon={<nextAction.icon className="h-4 w-4" aria-hidden="true" />}
                onClick={() => setActionTarget(nextAction)}
                className="w-full sm:w-auto"
              >
                {nextAction.label}
              </Button>
            </Section>
          )}

          <Section title="Payment">
            {payment ? (
              <>
                <dl className="divide-y divide-slate-100">
                  <Row label="Method">
                    <span className="capitalize">{payment.method.replace(/_/g, ' ').toLowerCase()}</span>
                  </Row>
                  <Row label="Amount">
                    <span className="tabular">{formatCurrency(payment.amount, payment.currency)}</span>
                  </Row>
                  <Row label="Status">
                    <PaymentStatusBadge status={payment.status} />
                  </Row>
                  {payment.paidAt && <Row label="Paid on">{formatDate(payment.paidAt)}</Row>}
                </dl>
                {payment.transactionId && (
                  <p className="mt-3 text-xs text-slate-600">
                    Transaction <span className="font-code text-slate-800">{payment.transactionId}</span>
                  </p>
                )}
              </>
            ) : (
              <p className="text-sm text-slate-700">No payment recorded for this booking yet.</p>
            )}
          </Section>

          <Section title="Documents">
            {documents.length > 0 ? (
              <ul className="divide-y divide-slate-100">
                {documents.map((doc: BookingDocument) => (
                  <li key={doc.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0">
                    <span className="flex min-w-0 items-center gap-2 text-sm text-slate-900">
                      <FileText className="h-4 w-4 flex-shrink-0 text-slate-600" aria-hidden="true" />
                      <span className="truncate">{doc.name}</span>
                    </span>
                    <a
                      href={doc.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`View ${doc.name} (opens in a new tab)`}
                      className="touch-link flex-shrink-0 text-sm font-semibold text-indigo-700 hover:underline underline-offset-4"
                    >
                      View
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-700">No documents uploaded yet.</p>
            )}

            <div className="mt-4 border-t border-slate-100 pt-4">
              <input
                ref={fileInputRef}
                id="agency-doc-upload"
                type="file"
                className="sr-only"
                onChange={handleFileChange}
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                aria-label="Choose a document to upload (PDF, DOC, DOCX, PNG or JPEG)"
              />
              {uploadFile ? (
                <div className="flex flex-wrap items-center gap-3">
                  <span className="min-w-0 flex-1 truncate text-sm text-slate-900">{uploadFile.name}</span>
                  <Button
                    size="sm"
                    onClick={handleUpload}
                    isLoading={uploading}
                    leftIcon={<Upload className="h-3.5 w-3.5" aria-hidden="true" />}
                  >
                    Upload
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost-neutral"
                    onClick={() => {
                      setUploadFile(null)
                      if (fileInputRef.current) fileInputRef.current.value = ''
                    }}
                  >
                    Remove
                  </Button>
                </div>
              ) : (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    leftIcon={<Upload className="h-3.5 w-3.5" aria-hidden="true" />}
                  >
                    Upload document
                  </Button>
                  <p className="mt-2 text-xs text-slate-600">PDF, DOC, DOCX, PNG or JPEG.</p>
                </>
              )}
            </div>
          </Section>
        </div>
      </div>

      {actionTarget && (
        <ConfirmDialog
          open={!!actionTarget}
          onClose={() => setActionTarget(null)}
          onConfirm={handleStatusAction}
          title={actionTarget.confirmTitle}
          description={actionTarget.confirmDescription}
          confirmLabel={actionTarget.label}
          isLoading={actioning}
          variant="default"
        />
      )}
    </div>
  )
}
