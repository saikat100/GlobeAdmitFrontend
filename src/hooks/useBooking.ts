import { useState } from 'react'
import { createBooking as apiCreate, updateBookingStatus } from '@/api/booking.api'
import type { Booking } from '@/types'

export function useBooking() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const createBooking = async (data: { serviceId: number; notes?: string; scheduledDate?: string }): Promise<Booking | null> => {
    setLoading(true); setError(null)
    try {
      const res = await apiCreate(data)
      return res ?? null
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Could not create the booking. Please try again.')
      return null
    } finally { setLoading(false) }
  }

  const cancelBooking = async (id: number, reason: string): Promise<boolean> => {
    setLoading(true); setError(null)
    try {
      await updateBookingStatus(id, 'CANCELLED', reason)
      return true
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Could not cancel the booking. Please try again.')
      return false
    } finally { setLoading(false) }
  }

  return { createBooking, cancelBooking, loading, error }
}
