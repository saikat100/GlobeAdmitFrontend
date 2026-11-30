import { useRef, useState, useCallback } from 'react'
import { UploadCloud, FileText, Trash2, AlertCircle } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { getBookings } from '@/api/booking.api'
import type { Booking, BookingDocument } from '@/types'
import { categoryCode } from '@/lib/utils'
import { initialsOf } from '@/components/brand/Placeholders'
import { formatDate, cn } from '@/lib/utils'
import { getDocumentsByBooking, uploadBookingDocument, deleteDocument } from '@/api/document.api'
import { Link } from 'react-router-dom'

const MAX_BOOKINGS = 30

interface BookingGroup {
  booking: Booking
  documents: BookingDocument[]
}

interface DocumentsData {
  bookings: Booking[]
  groups: BookingGroup[]
  truncated: boolean
  failedCount: number
}

/** Documents live under bookings, so: fetch the user's bookings, then each booking's documents. */
async function loadDocuments(): Promise<DocumentsData> {
  const resp = await getBookings({ page: 1, limit: 100 })
  const bookings = [...resp.data].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  const scoped = bookings.slice(0, MAX_BOOKINGS)
  const results = await Promise.allSettled(scoped.map((b) => getDocumentsByBooking(b.id)))
  let failedCount = 0
  const groups: BookingGroup[] = []
  results.forEach((r, i) => {
    if (r.status === 'rejected') {
      failedCount += 1
      return
    }
    if (r.value.length > 0) {
      groups.push({
        booking: scoped[i],
        documents: [...r.value].sort((x, y) => new Date(y.uploadedAt).getTime() - new Date(x.uploadedAt).getTime()),
      })
    }
  })
  return { bookings, groups, truncated: bookings.length > MAX_BOOKINGS || resp.meta.total > bookings.length, failedCount }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fileSizeLabel(bytes?: number): string {
  if (!bytes) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function fileTypeLabel(fileType: string): string {
  const ext = fileType.split('/').pop()?.toUpperCase() ?? fileType.toUpperCase()
  return ext
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function Documents() {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [selectedBookingId, setSelectedBookingId] = useState<string>('')
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  const { data, loading, error, execute: reload } = useApi<DocumentsData>(loadDocuments, { immediate: true })

  const bookings = data?.bookings ?? []
  const groups = data?.groups ?? []
  const totalDocs = groups.reduce((n, g) => n + g.documents.length, 0)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) setSelectedFile(file)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }
  const handleDragLeave = () => setIsDragging(false)
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) setSelectedFile(file)
  }

  const handleUpload = useCallback(async () => {
    if (!selectedFile || !selectedBookingId) return
    setUploading(true)
    setUploadError(null)
    try {
      await uploadBookingDocument(Number(selectedBookingId), selectedFile)
      setSelectedFile(null)
      setSelectedBookingId('')
      if (fileInputRef.current) fileInputRef.current.value = ''
      reload()
    } catch (err: any) {
      setUploadError(err?.response?.data?.message ?? 'Upload failed. Check the file type and size (up to 10 MB), then try again.')
    } finally {
      setUploading(false)
    }
  }, [selectedFile, selectedBookingId, reload])

  const handleDelete = useCallback(
    async (doc: BookingDocument) => {
      setDeletingId(doc.id)
      try {
        await deleteDocument(doc.id)
        await reload()
      } finally {
        setDeletingId(null)
      }
    },
    [reload]
  )

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-5">
        <h1 className="op-title text-3xl text-slate-950 sm:text-4xl">Documents</h1>
        <p className="mt-2 text-sm text-slate-600">Upload and manage the paperwork for each booking. Only you and the agency you booked can see it.</p>
      </div>

      <Card>
        <CardHeader>
          <h2 className="font-display text-base font-bold text-slate-900">Upload a document</h2>
        </CardHeader>
        <CardBody className="space-y-5">
          <div
            role="button"
            tabIndex={0}
            aria-label="Choose a file to upload, or drop one here"
            className={cn(
              'flex cursor-pointer select-none flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-8 transition-colors duration-200 sm:p-10',
              isDragging
                ? 'border-indigo-600 bg-indigo-50'
                : 'border-slate-300 bg-slate-50 hover:border-indigo-400 hover:bg-indigo-50/50'
            )}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                fileInputRef.current?.click()
              }
            }}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <UploadCloud className={cn('h-9 w-9', isDragging ? 'text-indigo-700' : 'text-slate-500')} aria-hidden="true" />
            <div className="text-center">
              <p className="text-sm font-semibold text-slate-800">Choose a file or drop it here</p>
              <p className="mt-1 text-xs text-slate-600">PDF, DOC, DOCX, JPG or PNG, up to 10 MB</p>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={handleFileChange}
            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
          />

          {selectedFile && (
            <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-end">
              <div className="min-w-0 flex-1">
                <p className="mb-1.5 text-sm font-semibold text-slate-800">Selected file</p>
                <div className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2.5">
                  <FileText className="h-4 w-4 flex-shrink-0 text-slate-500" aria-hidden="true" />
                  <span className="truncate text-sm text-slate-800">{selectedFile.name}</span>
                  <span className="ml-auto flex-shrink-0 text-xs text-slate-600">{fileSizeLabel(selectedFile.size)}</span>
                </div>
              </div>

              <div className="w-full sm:w-72">
                <label htmlFor="doc-booking" className="mb-1.5 block text-sm font-semibold text-slate-800">Attach to booking</label>
                <select
                  id="doc-booking"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600"
                  value={selectedBookingId}
                  onChange={(e) => setSelectedBookingId(e.target.value)}
                  disabled={loading}
                >
                  <option value="">Select a booking</option>
                  {bookings.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.bookingNumber} - {b.service?.title ?? 'Unknown service'}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-shrink-0 items-center gap-2">
                <Button
                  onClick={handleUpload}
                  isLoading={uploading}
                  disabled={!selectedBookingId || uploading}
                  leftIcon={<UploadCloud className="h-4 w-4" />}
                >
                  Upload
                </Button>
                <Button
                  variant="ghost-neutral"
                  onClick={() => {
                    setSelectedFile(null)
                    if (fileInputRef.current) fileInputRef.current.value = ''
                  }}
                >
                  Remove
                </Button>
              </div>
            </div>
          )}

          {uploadError && (
            <p role="alert" className="rounded-md bg-danger-50 px-3 py-2 text-sm font-medium text-danger-800">{uploadError}</p>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="font-display text-base font-bold text-slate-900">Uploaded documents</h2>
          {totalDocs > 0 && <Badge variant="secondary">{totalDocs}</Badge>}
        </CardHeader>
        <CardBody className="p-0">
          {loading && !data ? (
            <div className="space-y-3 p-5" role="status" aria-label="Loading documents">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex gap-4">
                  <Skeleton className="h-4 flex-1" />
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-16" />
                </div>
              ))}
            </div>
          ) : error && !data ? (
            <div role="alert" className="m-4 flex flex-col items-start gap-3 rounded-lg bg-danger-50 p-4 text-sm text-danger-800 sm:flex-row sm:items-center">
              <AlertCircle className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
              <p className="flex-1 font-medium">We could not load your documents. {error}</p>
              <Button variant="outline" size="sm" onClick={() => reload()}>Try again</Button>
            </div>
          ) : groups.length === 0 ? (
            <EmptyState
              className="m-4"
              icon={FileText}
              title="No documents yet"
              description={
                bookings.length === 0
                  ? 'Documents attach to a booking. Book a service first, then upload what the agency asks for.'
                  : 'Upload a document above and attach it to one of your bookings.'
              }
            />
          ) : (
            <div>
              {(data?.failedCount ?? 0) > 0 && (
                <p role="alert" className="border-b border-slate-200 bg-warning-50 px-5 py-2.5 text-sm text-warning-900">
                  Documents for {data?.failedCount} booking{data?.failedCount === 1 ? '' : 's'} could not be loaded.{' '}
                  <button type="button" onClick={() => reload()} className="touch-auto font-semibold underline">Try again</button>
                </p>
              )}
              {groups.map(({ booking, documents }) => (
                <section key={booking.id} aria-labelledby={`doc-group-${booking.id}`} className="border-b border-slate-200 last:border-b-0">
                  <header className="flex flex-wrap items-center gap-x-3 gap-y-1 bg-slate-50 px-5 py-3">
                    <span aria-hidden="true" className="font-code inline-flex h-7 w-11 items-center justify-center rounded-sm bg-indigo-700 text-xs text-white">
                      {booking.service?.category ? categoryCode(booking.service.category) : initialsOf(booking.agency?.name)}
                    </span>
                    <h3 id={`doc-group-${booking.id}`} className="font-code text-sm text-slate-950">{booking.bookingNumber}</h3>
                    <span className="min-w-0 flex-1 truncate text-sm text-slate-700">{booking.service?.title ?? 'Unknown service'}</span>
                    <Link to={`/dashboard/bookings/${booking.id}`} className="touch-link text-sm font-semibold text-indigo-700 hover:underline">
                      View booking
                    </Link>
                  </header>
                  <ul className="divide-y divide-slate-100">
                    {documents.map((doc) => (
                      <li key={doc.id} className="flex items-center gap-3 px-5 py-3">
                        <FileText className="h-4 w-4 flex-shrink-0 text-slate-500" aria-hidden="true" />
                        <div className="min-w-0 flex-1">
                          <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer" className="block truncate text-sm font-semibold text-slate-900 hover:text-indigo-700 hover:underline">
                            {doc.name}
                          </a>
                          <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs text-slate-600">
                            <span>{fileTypeLabel(doc.fileType)}</span>
                            {doc.fileSize ? <span className="tabular">{fileSizeLabel(doc.fileSize)}</span> : null}
                            <span>Uploaded {formatDate(doc.uploadedAt)}</span>
                          </p>
                        </div>
                        <Button
                          variant="ghost-neutral"
                          size="icon"
                          onClick={() => handleDelete(doc)}
                          disabled={deletingId === doc.id}
                          isLoading={deletingId === doc.id}
                          aria-label={`Delete ${doc.name}`}
                          className="hover:text-danger-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
              {data?.truncated && (
                <p className="border-t border-slate-200 px-5 py-3 text-xs text-slate-600">
                  Showing documents from your {MAX_BOOKINGS} most recent bookings. Open an older booking to see its documents.
                </p>
              )}
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  )
}
