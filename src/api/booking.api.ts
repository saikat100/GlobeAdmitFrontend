import apiClient from './client'
import type { Booking } from '@/types'

export interface BookingQueryParams {
  page?: number
  limit?: number
  status?: string
  serviceId?: number
  agencyId?: number
}

export interface PaginatedBookings {
  data: Booking[]
  meta: { total: number; page: number; limit: number; totalPages: number }
}

export const getBookings = async (params: BookingQueryParams = {}): Promise<PaginatedBookings> => {
  const res = await apiClient.get<PaginatedBookings>('/bookings', { params })
  return {
    data: res.data?.data ?? [],
    meta: res.data?.meta ?? { total: 0, page: 1, limit: 10, totalPages: 0 },
  }
}

export const getBookingById = async (id: number): Promise<Booking> => {
  const res = await apiClient.get(`/bookings/${id}`)
  return res.data?.data
}

export const createBooking = async (data: { serviceId: number; notes?: string; scheduledDate?: string }): Promise<Booking> => {
  const res = await apiClient.post('/bookings', data)
  return res.data?.data
}

export const updateBookingStatus = async (id: number, status: string, reason?: string): Promise<Booking> => {
  const res = await apiClient.patch(`/bookings/${id}/status`, { status, cancellationReason: reason })
  return res.data?.data
}
