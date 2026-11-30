import { useRef, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  ArrowLeft,
  Calendar,
  FileText,
  Upload,
  Building2,
  Mail,
  Phone,
  Check,
  Clock,
  Luggage,
  Plane,
  X,
  Ban,
  RotateCcw,
  MessageSquare,
} from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { StatusBadge } from '@/components/dashboard/StatusBadge'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'
import { Button, buttonVariants } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Skeleton } from '@/components/ui/Skeleton'
import { getBookingById } from '@/api/booking.api'
import type { Booking, BookingDocument } from '@/types'
import { BookingStatus, PaymentStatus } from '@/types'
import { formatDate, formatCurrency, categoryCode, cn } from '@/lib/utils'
import { initialsOf } from '@/components/brand/Placeholders'
import { uploadBookingDocument } from '@/api/document.api'

// ─── Stage stepper ────────────────────────────────────────────────────────────
// Four normal stages, each with its own icon and a text state (Done / Current / Next).
// Terminal states that leave the normal route are stated in words under the stepper.

const STEPS: { status: BookingStatus; label: string; icon: React.ElementType; hint: string }[] = [
  { status: 'PENDING', label: 'Pending', icon: Clock, hint: 'Waiting for the agency to accept' },
  { status: 'CONFIRMED', label: 'Confirmed', icon: Luggage, hint: 'Agency accepted; upload your documents' },
  { status: 'IN_PROGRESS', label: 'In progress', icon: Plane, hint: 'Agency is working on your file' },
  { status: 'COMPLETED', label: 'Completed', icon: Check, hint: 'Service delivered' },
]

const TERMINAL: Partial<Record<BookingStatus, { text: string; icon: React.ElementType; cls: string }>> = {
  CANCELLED: { text: 'This booking was cancelled. No further steps are expected.', icon: X, cls: 'bg-danger-50 text-danger-900' },
  REJECTED: { text: 'The agency declined this booking. You can book another agency.', icon: Ban, cls: 'bg-slate-100 text-slate-900' },
  REFUNDED: { text: 'This booking was refunded. See the payment section for details.', icon: RotateCcw, cls: 'bg-slate-100 text-slate-900' },
}

function StageStepper({ status }: { status: BookingStatus }) {
  const terminal = TERMINAL[status]
  const idx = STEPS.findIndex((s) => s.status === status)
  const current = terminal ? -1 : idx === -1 ? 0 : idx

  return (
    <div>
      <ol className="grid grid-cols-1 gap-2 sm:grid-cols-4" aria-label="Booking stages">
        {STEPS.map((step, i) => {
          const done = !terminal && i < current
          const isCurrent = !terminal && i === current
          const Icon = done ? Check : step.icon
          return (
            <li
              key={step.status}
              aria-current={isCurrent ? 'step' : undefined}
              className={cn(
                'stage-step flex items-center gap-3 rounded-md px-3 py-2.5 sm:flex-col sm:items-start sm:gap-1.5',
                isCurrent
                  ? 'bg-indigo-700 text-white'
                  : done
                    ? 'bg-indigo-50 text-indigo-900'
                    : 'border border-dashed border-slate-300 text-slate-600'
              )}
            >
              <span className="flex items-center gap-2">
                <Icon className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                <span className="font-display text-sm font-bold uppercase tracking-wide">{step.label}</span>
              </span>
              <span className={cn('text-xs', isCurrent ? 'text-indigo-100' : '')}>
                <span className="font-semibold">{done ? 'Done' : isCurrent ? 'Current stage' : terminal ? 'Not reached' : 'Next'}</span>
                <span className="hidden sm:inline"> · {step.hint}</span>
              </span>
            </li>
          )
        })}
      </ol>
      {terminal && (
        <p className={cn('mt-3 flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold', terminal.cls)} role="status">
          <terminal.icon className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
          {terminal.text}
        </p>
      )}
    </div>
  )
}

function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const map: Record<PaymentStatus, { variant: 'warning' | 'success' | 'danger' | 'info' | 'secondary'; label: string }> = {
    PENDING: { variant: 'warning', label: 'Payment pending' },
    PAID: { variant: 'success', label: 'Paid' },
    COMPLETED: { variant: 'success', label: 'Completed' },
    FAILED: { variant: 'danger', label: 'Failed' },
    REFUNDED: { variant: 'info', label: 'Refunded' },
    PARTIALLY_REFUNDED: { variant: 'secondary', label: 'Partial refund' },
  }
  const cfg = map[status] ?? { variant: 'secondary' as const, label: String(status) }
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>
}

function Row({ label, children }: { label: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 text-sm">
      <dt className="flex items-center gap-1.5 text-slate-600">{label}</dt>
      <dd className="text-right font-semibold text-slate-900">{children}</dd>
    </div>
  )
}

export default function BookingDetail() {
  const { id } = useParams<{ id: string }>()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploadFile, setUploadFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')

  const { data: booking, loading, execute: refetch } = useApi<Booking>(
    () => getBookingById(Number(id)),
    { immediate: true, deps: [id] }
  )

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setUploadFile(file)
      setUploadError('')
    }
  }

  const handleUpload = async () => {
    if (!uploadFile || !booking) return
    setUploading(true)
    setUploadError('')
    try {
      await uploadBookingDocument(booking.id, uploadFile)
      setUploadFile(null)
      if (fileInputRef.current) fileInputRef.current.value = ''
      refetch()
    } catch {
      setUploadError('Upload failed. Check the file type (PDF, DOC, DOCX, PNG, JPEG) and size, then try again.')
    } finally {
      setUploading(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6" role="status" aria-label="Loading booking">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-28 w-full" />
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      </div>
    )
  }

  if (!booking) {
    return (
      <div className="py-20 text-center">
        <p className="text-slate-700">Booking not found.</p>
        <Link to="/dashboard/bookings" className="touch-link mt-2 text-sm font-semibold text-indigo-700 underline">
          Back to bookings
        </Link>
      </div>
    )
  }

  const { service, agency, payment, documents = [] } = booking
  const code = service?.category ? categoryCode(service.category) : initialsOf(agency?.name)
  const canUpload = !['CANCELLED', 'REJECTED', 'REFUNDED'].includes(booking.status)

  return (
    <div className="space-y-6">
      <Link
        to="/dashboard/bookings"
        className="touch-link w-fit gap-1.5 text-sm font-semibold text-slate-700 hover:text-indigo-700"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to bookings
      </Link>

      {/* The tag: reference, service, status, price */}
      <header className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-card sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          <span className="font-code hidden h-14 w-16 flex-shrink-0 items-center justify-center rounded-sm bg-indigo-700 text-base text-white sm:flex" aria-hidden="true">
            {code}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-code text-sm text-slate-700">{booking.bookingNumber}</span>
              <StatusBadge status={booking.status} />
            </div>
            <h1 className="mt-1.5 font-display text-2xl font-extrabold leading-tight text-slate-950">{service?.title ?? 'Service'}</h1>
            {agency && <p className="mt-0.5 flex items-center gap-1.5 text-sm text-slate-600"><Building2 className="h-3.5 w-3.5" aria-hidden="true" />{agency.name}</p>}
          </div>
        </div>
        <p className="font-display text-3xl font-extrabold text-slate-950 tabular">{formatCurrency(booking.totalAmount, booking.currency)}</p>
      </header>

      <section aria-labelledby="stages-h" className="space-y-3">
        <h2 id="stages-h" className="font-display text-base font-bold text-slate-900">Where your booking is</h2>
        <StageStepper status={booking.status} />
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          {/* Documents come first: they are the user's action */}
          <Card>
            <CardHeader>
              <h2 className="font-display text-base font-bold text-slate-900">Documents</h2>
              <span className="text-xs text-slate-600">{documents.length} uploaded</span>
            </CardHeader>
            <CardBody className="space-y-4">
              {documents.length > 0 ? (
                <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                  {documents.map((doc: BookingDocument) => (
                    <li key={doc.id} className="flex items-center justify-between gap-3 px-3 py-2">
                      <span className="flex min-w-0 items-center gap-2">
                        <FileText className="h-4 w-4 flex-shrink-0 text-slate-500" aria-hidden="true" />
                        <span className="truncate text-sm text-slate-800">{doc.name}</span>
                      </span>
                      <a
                        href={doc.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="touch-link flex-shrink-0 text-sm font-semibold text-indigo-700 hover:underline"
                        aria-label={`View ${doc.name}`}
                      >
                        View
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-700">No documents yet. Upload what your agency asked for so they can start.</p>
              )}

              {canUpload && (
                <div className="space-y-2 border-t border-dashed border-slate-300 pt-4">
                  <input
                    ref={fileInputRef}
                    id="booking-doc-input"
                    type="file"
                    className="sr-only"
                    onChange={handleFileChange}
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    aria-describedby={uploadError ? 'upload-error' : 'upload-help'}
                  />
                  {uploadFile ? (
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="min-w-0 flex-1 truncate text-sm text-slate-800">{uploadFile.name}</span>
                      <Button size="sm" onClick={handleUpload} isLoading={uploading} leftIcon={<Upload className="h-3.5 w-3.5" />}>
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
                    <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} leftIcon={<Upload className="h-3.5 w-3.5" />}>
                      Choose a document
                    </Button>
                  )}
                  <p id="upload-help" className="text-xs text-slate-600">PDF, DOC, DOCX, PNG or JPEG.</p>
                  {uploadError && (
                    <p id="upload-error" role="alert" className="text-sm font-medium text-danger-700">{uploadError}</p>
                  )}
                </div>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="font-display text-base font-bold text-slate-900">Payment</h2>
              {payment && <PaymentStatusBadge status={payment.status} />}
            </CardHeader>
            <CardBody>
              {payment ? (
                <dl className="space-y-3">
                  <Row label="Amount"><span className="tabular">{formatCurrency(payment.amount, payment.currency)}</span></Row>
                  <Row label="Method"><span className="capitalize">{payment.method.replace(/_/g, ' ').toLowerCase()}</span></Row>
                  {payment.paidAt && <Row label="Paid on">{formatDate(payment.paidAt)}</Row>}
                  {payment.transactionId && <Row label="Transaction"><span className="font-code text-xs">{payment.transactionId}</span></Row>}
                </dl>
              ) : (
                <p className="text-sm text-slate-700">No payment recorded for this booking yet.</p>
              )}
            </CardBody>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <h2 className="font-display text-base font-bold text-slate-900">Booking info</h2>
            </CardHeader>
            <CardBody className="space-y-3">
              <dl className="space-y-3">
                {booking.scheduledDate && (
                  <Row label={<><Calendar className="h-4 w-4" aria-hidden="true" />Scheduled</>}>{formatDate(booking.scheduledDate)}</Row>
                )}
                <Row label="Created">{formatDate(booking.createdAt)}</Row>
              </dl>
              {booking.notes && (
                <div className="border-t border-slate-100 pt-3">
                  <p className="text-sm font-semibold text-slate-700">Your notes</p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-800">{booking.notes}</p>
                </div>
              )}
            </CardBody>
          </Card>

          {agency && (
            <Card>
              <CardHeader>
                <h2 className="font-display text-base font-bold text-slate-900">Your agency</h2>
              </CardHeader>
              <CardBody className="space-y-4">
                <div className="flex items-center gap-3">
                  {agency.logo ? (
                    <img src={agency.logo} alt="" className="h-12 w-12 rounded-md border border-slate-200 object-cover" />
                  ) : (
                    <span className="flex h-12 w-12 items-center justify-center rounded-md bg-indigo-700 text-white">
                      <Building2 className="h-5 w-5" aria-hidden="true" />
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">{agency.name}</p>
                    {agency.city && <p className="text-xs text-slate-600">{agency.city}, {agency.country}</p>}
                  </div>
                </div>
                <div className="flex flex-col items-start gap-1 text-sm">
                  {agency.email && (
                    <a href={`mailto:${agency.email}`} className="touch-link gap-2 break-all text-slate-800 hover:text-indigo-700">
                      <Mail className="h-4 w-4 flex-shrink-0 text-slate-500" aria-hidden="true" />
                      {agency.email}
                    </a>
                  )}
                  {agency.phone && (
                    <a href={`tel:${agency.phone}`} className="touch-link gap-2 text-slate-800 hover:text-indigo-700">
                      <Phone className="h-4 w-4 flex-shrink-0 text-slate-500" aria-hidden="true" />
                      {agency.phone}
                    </a>
                  )}
                </div>
                <Link to="/dashboard/messages" className={buttonVariants({ variant: 'outline', size: 'md' })}>
                  <MessageSquare className="h-4 w-4" aria-hidden="true" /> Message the agency
                </Link>
              </CardBody>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
