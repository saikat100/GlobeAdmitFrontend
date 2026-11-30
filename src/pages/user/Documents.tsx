import { useRef, useState, useCallback } from 'react'
import { UploadCloud, FileText, Trash2 } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { getBookings } from '@/api/booking.api'
import type { Booking, BookingDocument } from '@/types'
import { formatDate, cn } from '@/lib/utils'
import apiClient from '@/api/client'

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

  const { data: bookingsResp, loading: bookingsLoading } = useApi<{
    data: Booking[]
  }>(() => getBookings({ limit: 100 }), { immediate: true })

  const bookings: Booking[] = bookingsResp?.data ?? []

  // Collect all documents from all bookings
  const allDocuments: Array<BookingDocument & { bookingNumber: string }> = bookings.flatMap(
    (b) =>
      (b.documents ?? []).map((doc) => ({
        ...doc,
        bookingNumber: b.bookingNumber,
      }))
  )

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

  const { execute: refetchBookings } = useApi<{ data: Booking[] }>(
    () => getBookings({ limit: 100 }),
    { immediate: false }
  )

  const handleUpload = useCallback(async () => {
    if (!selectedFile || !selectedBookingId) return
    setUploading(true)
    setUploadError(null)
    try {
      const formData = new FormData()
      formData.append('file', selectedFile)
      formData.append('bookingId', selectedBookingId)
      await apiClient.post(`/bookings/${selectedBookingId}/documents`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      setSelectedFile(null)
      setSelectedBookingId('')
      if (fileInputRef.current) fileInputRef.current.value = ''
      refetchBookings()
    } catch (err: any) {
      setUploadError(err?.response?.data?.message ?? 'Upload failed. Please try again.')
    } finally {
      setUploading(false)
    }
  }, [selectedFile, selectedBookingId, refetchBookings])

  const handleDelete = useCallback(
    async (doc: BookingDocument & { bookingNumber: string }) => {
      setDeletingId(doc.id)
      try {
        await apiClient.delete(`/bookings/${doc.bookingId}/documents/${doc.id}`)
        refetchBookings()
      } finally {
        setDeletingId(null)
      }
    },
    [refetchBookings]
  )

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Documents</h1>
        <p className="text-sm text-slate-500 mt-1">Upload and manage documents for your bookings</p>
      </div>

      {/* Upload section */}
      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold text-slate-700">Upload Document</h2>
        </CardHeader>
        <CardBody className="space-y-5">
          {/* Drop zone */}
          <div
            className={cn(
              'border-2 border-dashed rounded-xl p-10 flex flex-col items-center justify-center gap-3 cursor-pointer transition-colors duration-200 select-none',
              isDragging
                ? 'border-indigo-400 bg-indigo-50'
                : 'border-slate-200 bg-slate-50 hover:border-indigo-300 hover:bg-indigo-50/40'
            )}
            onClick={() => fileInputRef.current?.click()}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <UploadCloud
              className={cn(
                'w-10 h-10 transition-colors',
                isDragging ? 'text-indigo-500' : 'text-slate-400'
              )}
            />
            <div className="text-center">
              <p className="text-sm font-medium text-slate-700">
                Click to upload or drag and drop
              </p>
              <p className="text-xs text-slate-400 mt-1">
                PDF, DOC, DOCX, JPG, PNG (max 10 MB)
              </p>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={handleFileChange}
            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
          />

          {/* File + booking selection + upload button */}
          {selectedFile && (
            <div className="flex flex-col sm:flex-row items-start sm:items-end gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-xs text-slate-500 mb-1 font-medium">Selected file</p>
                <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                  <FileText className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  <span className="text-sm text-slate-700 truncate">{selectedFile.name}</span>
                  <span className="text-xs text-slate-400 ml-auto flex-shrink-0">
                    {fileSizeLabel(selectedFile.size)}
                  </span>
                </div>
              </div>

              <div className="w-full sm:w-64">
                <p className="text-xs text-slate-500 mb-1 font-medium">Booking</p>
                <select
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  value={selectedBookingId}
                  onChange={(e) => setSelectedBookingId(e.target.value)}
                  disabled={bookingsLoading}
                >
                  <option value="">Select a booking…</option>
                  {bookings.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.bookingNumber} — {b.service?.title ?? 'Unknown Service'}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                <Button
                  size="sm"
                  onClick={handleUpload}
                  isLoading={uploading}
                  disabled={!selectedBookingId || uploading}
                  leftIcon={<UploadCloud className="w-3.5 h-3.5" />}
                >
                  Upload
                </Button>
                <button
                  onClick={() => {
                    setSelectedFile(null)
                    if (fileInputRef.current) fileInputRef.current.value = ''
                  }}
                  className="text-xs text-slate-400 hover:text-slate-600 transition-colors"
                >
                  Remove
                </button>
              </div>
            </div>
          )}

          {uploadError && (
            <p className="text-sm text-red-500">{uploadError}</p>
          )}
        </CardBody>
      </Card>

      {/* Documents table */}
      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold text-slate-700">Uploaded Documents</h2>
          {allDocuments.length > 0 && (
            <Badge variant="secondary">{allDocuments.length}</Badge>
          )}
        </CardHeader>
        <CardBody className="p-0">
          {bookingsLoading ? (
            <div className="p-5 space-y-3 animate-pulse">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex gap-4">
                  <div className="h-4 bg-slate-200 rounded flex-1" />
                  <div className="h-4 bg-slate-100 rounded w-24" />
                  <div className="h-4 bg-slate-100 rounded w-16" />
                </div>
              ))}
            </div>
          ) : allDocuments.length === 0 ? (
            <div className="p-14 text-center">
              <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-600 font-medium text-sm">No documents yet</p>
              <p className="text-slate-400 text-xs mt-1">Upload a document above to get started.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50">
                    <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      Name
                    </th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      Booking
                    </th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      Type
                    </th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      Uploaded
                    </th>
                    <th className="text-right px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {allDocuments.map((doc) => (
                    <tr key={doc.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-slate-400 flex-shrink-0" />
                          <a
                            href={doc.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-slate-800 hover:text-indigo-600 truncate max-w-[200px] transition-colors"
                          >
                            {doc.name}
                          </a>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <span className="font-mono text-xs text-slate-500">{doc.bookingNumber}</span>
                      </td>
                      <td className="px-5 py-3">
                        <Badge variant="secondary">{fileTypeLabel(doc.fileType)}</Badge>
                      </td>
                      <td className="px-5 py-3 text-slate-500">
                        {formatDate(doc.uploadedAt)}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          onClick={() => handleDelete(doc)}
                          disabled={deletingId === doc.id}
                          className="p-1.5 rounded-md text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors disabled:opacity-50"
                          aria-label="Delete document"
                        >
                          {deletingId === doc.id ? (
                            <span className="inline-block w-4 h-4 border-2 border-red-400 border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  )
}
