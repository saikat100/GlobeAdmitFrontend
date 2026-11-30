import { useRef, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  ArrowLeft,
  Calendar,
  FileText,
  Upload,
  Mail,
  Phone,
  Hash,
  CreditCard,
  Check,
  Clock,
  User as UserIcon,
  CheckCircle,
  PlayCircle,
  Flag,
} from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { StatusBadge } from '@/components/dashboard/StatusBadge'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { getBookingById, updateBookingStatus } from '@/api/booking.api'
import type { Booking, BookingDocument } from '@/types'
import { BookingStatus, PaymentStatus } from '@/types'
import { formatDate, formatCurrency, cn } from '@/lib/utils'
import apiClient from '@/api/client'

// ─── Status Timeline ──────────────────────────────────────────────────────────

const TIMELINE_STEPS = [
  { status: 'PENDING', label: 'Pending', icon: Clock },
  { status: 'CONFIRMED', label: 'Confirmed', icon: Check },
  { status: 'IN_PROGRESS', label: 'In Progress', icon: Clock },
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
  const isCancelled = status === 'CANCELLED'

  return (
    <div className="w-full">
      <div className="flex items-center">
        {TIMELINE_STEPS.map((step, idx) => {
          const isDone = !isCancelled && idx < activeIdx
          const isCurrent = !isCancelled && idx === activeIdx

          return (
            <div key={step.status} className="flex-1 flex items-center">
              <div className="flex flex-col items-center flex-shrink-0">
                <div
                  className={cn(
                    'w-8 h-8 rounded-full flex items-center justify-center border-2 transition-colors',
                    isDone
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : isCurrent
                      ? 'bg-white border-indigo-600 text-indigo-600'
                      : 'bg-white border-slate-200 text-slate-300'
                  )}
                >
                  {isDone ? <Check className="w-4 h-4" /> : <step.icon className="w-4 h-4" />}
                </div>
                <span
                  className={cn(
                    'text-xs mt-1.5 font-medium whitespace-nowrap',
                    isCurrent ? 'text-indigo-600' : isDone ? 'text-slate-600' : 'text-slate-400'
                  )}
                >
                  {step.label}
                </span>
              </div>
              {idx < TIMELINE_STEPS.length - 1 && (
                <div
                  className={cn(
                    'flex-1 h-0.5 mx-2 mb-5 rounded transition-colors',
                    idx < activeIdx && !isCancelled ? 'bg-indigo-600' : 'bg-slate-200'
                  )}
                />
              )}
            </div>
          )
        })}
      </div>
      {isCancelled && (
        <div className="mt-3 flex items-center gap-2 text-red-700 text-xs font-medium">
          <div className="w-2 h-2 rounded-full bg-red-500" />
          This booking was cancelled
        </div>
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
    PARTIALLY_REFUNDED: { variant: 'secondary', label: 'Partial Refund' },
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
    label: 'Confirm Booking',
    nextStatus: 'CONFIRMED',
    icon: CheckCircle,
    variant: 'default',
    confirmTitle: 'Confirm Booking',
    confirmDescription: 'Are you sure you want to confirm this booking? The client will be notified.',
  },
  ['CONFIRMED']: {
    label: 'Start Work',
    nextStatus: 'IN_PROGRESS',
    icon: PlayCircle,
    variant: 'outline',
    confirmTitle: 'Start Work',
    confirmDescription: 'Mark this booking as In Progress? This indicates work has begun.',
  },
  ['IN_PROGRESS']: {
    label: 'Mark Complete',
    nextStatus: 'COMPLETED',
    icon: Flag,
    variant: 'success',
    confirmTitle: 'Complete Booking',
    confirmDescription: 'Mark this booking as Completed? This action will finalize the booking.',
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
      const formData = new FormData()
      formData.append('file', uploadFile)
      formData.append('bookingId', String(booking.id))
      await apiClient.post(`/bookings/${booking.id}/documents`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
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
      <div className="space-y-6 animate-pulse">
        <div className="h-6 w-24 bg-slate-200 rounded" />
        <div className="grid lg:grid-cols-2 gap-6">
          {[1, 2].map((i) => (
            <div key={i} className="space-y-4">
              <div className="bg-white rounded-xl border border-slate-200 p-5 h-40" />
              <div className="bg-white rounded-xl border border-slate-200 p-5 h-32" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (!booking) {
    return (
      <div className="text-center py-20">
        <p className="text-slate-500">Booking not found.</p>
        <Link to="/agency/bookings" className="mt-4 inline-block text-indigo-600 text-sm font-medium">
          Back to bookings
        </Link>
      </div>
    )
  }

  const { user, service, payment, documents = [] } = booking
  const nextAction = STATUS_ACTIONS[booking.status]

  return (
    <div className="space-y-6">
      {/* Back */}
      <Link
        to="/agency/bookings"
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 font-medium transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Bookings
      </Link>

      <div className="grid lg:grid-cols-2 gap-6 items-start">
        {/* ── Left Column ─────────────────────────────────────────────────── */}
        <div className="space-y-5">
          {/* Header card */}
          <Card>
            <CardBody className="space-y-4">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <h2 className="text-lg font-bold text-slate-900 leading-tight">
                  {service?.title ?? 'Booking'}
                </h2>
                <StatusBadge status={booking.status} />
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <Hash className="w-4 h-4 flex-shrink-0" />
                <span className="font-mono tracking-widest text-slate-700">{booking.bookingNumber}</span>
              </div>
            </CardBody>
          </Card>

          {/* Timeline */}
          <Card>
            <CardHeader>
              <h3 className="text-sm font-semibold text-slate-700">Status Timeline</h3>
            </CardHeader>
            <CardBody>
              <StatusTimeline status={booking.status} />
            </CardBody>
          </Card>

          {/* Client Info */}
          {user && (
            <Card>
              <CardHeader>
                <h3 className="text-sm font-semibold text-slate-700">Client Information</h3>
              </CardHeader>
              <CardBody className="space-y-4">
                <div className="flex items-center gap-3">
                  {user.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-12 h-12 rounded-full object-cover border border-slate-200"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
                      <UserIcon className="w-5 h-5 text-indigo-600" />
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{user.name}</p>
                    <p className="text-xs text-slate-500">Client</p>
                  </div>
                </div>
                <div className="space-y-2 text-sm">
                  <a
                    href={`mailto:${user.email}`}
                    className="flex items-center gap-2 text-slate-600 hover:text-indigo-600 transition-colors"
                  >
                    <Mail className="w-4 h-4 text-slate-400" />
                    {user.email}
                  </a>
                  {user.phone && (
                    <a
                      href={`tel:${user.phone}`}
                      className="flex items-center gap-2 text-slate-600 hover:text-indigo-600 transition-colors"
                    >
                      <Phone className="w-4 h-4 text-slate-400" />
                      {user.phone}
                    </a>
                  )}
                </div>
              </CardBody>
            </Card>
          )}

          {/* Booking Info */}
          <Card>
            <CardHeader>
              <h3 className="text-sm font-semibold text-slate-700">Booking Details</h3>
            </CardHeader>
            <CardBody className="space-y-3 text-sm">
              {booking.scheduledDate && (
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-slate-500">
                    <Calendar className="w-4 h-4" />
                    Scheduled
                  </div>
                  <span className="font-medium text-slate-800">{formatDate(booking.scheduledDate)}</span>
                </div>
              )}
              <div className="flex items-start justify-between gap-2">
                <span className="text-slate-500">Created</span>
                <span className="font-medium text-slate-800">{formatDate(booking.createdAt)}</span>
              </div>
              <div className="flex items-start justify-between gap-2">
                <span className="text-slate-500">Priority</span>
                <Badge variant={
                  booking.priority === 'URGENT' ? 'danger' :
                  booking.priority === 'HIGH' ? 'warning' :
                  booking.priority === 'NORMAL' ? 'info' : 'default'
                }>
                  {booking.priority}
                </Badge>
              </div>
              {booking.notes && (
                <div className="pt-2 border-t border-slate-100">
                  <p className="text-xs text-slate-400 uppercase tracking-wide font-medium mb-1">Notes</p>
                  <p className="text-slate-700 leading-relaxed">{booking.notes}</p>
                </div>
              )}
              {booking.cancellationReason && (
                <div className="pt-2 border-t border-slate-100">
                  <p className="text-xs text-slate-400 uppercase tracking-wide font-medium mb-1">Cancellation Reason</p>
                  <p className="text-slate-700 leading-relaxed">{booking.cancellationReason}</p>
                </div>
              )}
            </CardBody>
          </Card>
        </div>

        {/* ── Right Column ────────────────────────────────────────────────── */}
        <div className="space-y-5">
          {/* Status Actions */}
          {nextAction && (
            <Card>
              <CardHeader>
                <h3 className="text-sm font-semibold text-slate-700">Booking Actions</h3>
              </CardHeader>
              <CardBody>
                <p className="text-sm text-slate-500 mb-4">
                  Update the booking status as work progresses.
                </p>
                <Button
                  variant={nextAction.variant}
                  leftIcon={<nextAction.icon className="w-4 h-4" />}
                  onClick={() => setActionTarget(nextAction)}
                  className="w-full"
                >
                  {nextAction.label}
                </Button>
              </CardBody>
            </Card>
          )}

          {/* Payment */}
          <Card>
            <CardHeader>
              <h3 className="text-sm font-semibold text-slate-700">Payment</h3>
            </CardHeader>
            <CardBody className="space-y-3 text-sm">
              {payment ? (
                <>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-slate-500">
                      <CreditCard className="w-4 h-4" />
                      Method
                    </div>
                    <span className="font-medium text-slate-800 capitalize">
                      {payment.method.replace(/_/g, ' ').toLowerCase()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Amount</span>
                    <span className="font-bold text-slate-900">
                      {formatCurrency(payment.amount, payment.currency)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Status</span>
                    <PaymentStatusBadge status={payment.status} />
                  </div>
                  {payment.paidAt && (
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Paid on</span>
                      <span className="font-medium text-slate-800">{formatDate(payment.paidAt)}</span>
                    </div>
                  )}
                  {payment.transactionId && (
                    <div className="pt-2 border-t border-slate-100 text-xs text-slate-400">
                      Txn: <span className="font-mono">{payment.transactionId}</span>
                    </div>
                  )}
                </>
              ) : (
                <p className="text-slate-400">No payment information available.</p>
              )}
            </CardBody>
          </Card>

          {/* Documents */}
          <Card>
            <CardHeader>
              <h3 className="text-sm font-semibold text-slate-700">Documents</h3>
            </CardHeader>
            <CardBody className="space-y-4">
              {documents.length > 0 ? (
                <ul className="space-y-2">
                  {documents.map((doc: BookingDocument) => (
                    <li
                      key={doc.id}
                      className="flex items-center justify-between gap-3 bg-slate-50 rounded-lg px-3 py-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="w-4 h-4 text-slate-400 flex-shrink-0" />
                        <span className="text-sm text-slate-700 truncate">{doc.name}</span>
                      </div>
                      <a
                        href={doc.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-indigo-600 hover:text-indigo-700 font-medium flex-shrink-0"
                      >
                        View
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-400">No documents uploaded.</p>
              )}

              {/* Upload */}
              <div className="pt-3 border-t border-slate-100 space-y-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  onChange={handleFileChange}
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                />
                {uploadFile ? (
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-slate-700 truncate flex-1">{uploadFile.name}</span>
                    <Button
                      size="sm"
                      onClick={handleUpload}
                      isLoading={uploading}
                      leftIcon={<Upload className="w-3.5 h-3.5" />}
                    >
                      Upload
                    </Button>
                    <button
                      onClick={() => {
                        setUploadFile(null)
                        if (fileInputRef.current) fileInputRef.current.value = ''
                      }}
                      className="text-slate-400 hover:text-slate-600 text-xs"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    leftIcon={<Upload className="w-3.5 h-3.5" />}
                  >
                    Upload Document
                  </Button>
                )}
              </div>
            </CardBody>
          </Card>

          {/* Service Summary */}
          {service && (
            <Card>
              <CardHeader>
                <h3 className="text-sm font-semibold text-slate-700">Service</h3>
              </CardHeader>
              <CardBody className="space-y-3 text-sm">
                {service.thumbnail && (
                  <img
                    src={service.thumbnail}
                    alt={service.title}
                    className="w-full h-32 object-cover rounded-lg border border-slate-100"
                  />
                )}
                <p className="font-semibold text-slate-900">{service.title}</p>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Amount</span>
                  <span className="font-bold text-slate-900">
                    {formatCurrency(booking.totalAmount, booking.currency)}
                  </span>
                </div>
              </CardBody>
            </Card>
          )}
        </div>
      </div>

      {/* Status action confirm */}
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
