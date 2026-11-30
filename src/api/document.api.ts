import apiClient from './client'
import type { BookingDocument } from '@/types'

/** Documents are listed per booking: GET /documents/booking/:bookingId. */
export const getDocumentsByBooking = async (bookingId: number): Promise<BookingDocument[]> => {
  const res = await apiClient.get(`/documents/booking/${bookingId}`)
  return Array.isArray(res.data?.data) ? res.data.data : []
}

export const uploadBookingDocument = async (bookingId: number, file: File): Promise<BookingDocument> => {
  const form = new FormData()
  form.append('document', file)
  form.append('name', file.name)
  const res = await apiClient.post(`/documents/booking/${bookingId}`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data?.data
}

export const deleteDocument = async (id: number): Promise<void> => {
  await apiClient.delete(`/documents/${id}`)
}
