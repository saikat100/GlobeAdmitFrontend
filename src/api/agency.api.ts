import apiClient from './client'
import type { Agency, Booking } from '@/types'

export interface AgencyQueryParams {
  page?: number
  limit?: number
  search?: string
  city?: string
  country?: string
  isVerified?: boolean
  sortBy?: string
}

export interface PaginatedAgencies {
  data: Agency[]
  meta: { total: number; page: number; limit: number; totalPages: number }
}

export interface PaginatedBookings {
  data: Booking[]
  meta: { total: number; page: number; limit: number; totalPages: number }
}

export const getAgencies = async (params: AgencyQueryParams = {}): Promise<PaginatedAgencies> => {
  const res = await apiClient.get<PaginatedAgencies>('/agencies', { params })
  return {
    data: res.data?.data ?? [],
    meta: res.data?.meta ?? { total: 0, page: 1, limit: 10, totalPages: 0 },
  }
}

export const getAgencyBySlug = async (slug: string): Promise<Agency> => {
  const res = await apiClient.get(`/agencies/${slug}`)
  return res.data?.data
}

export const getAgencyDashboard = async (): Promise<any> => {
  const res = await apiClient.get('/agencies/dashboard')
  return res.data?.data
}

export const getAgencyBookings = async (params: { page?: number; limit?: number; status?: string } = {}): Promise<PaginatedBookings> => {
  const res = await apiClient.get<PaginatedBookings>('/agencies/bookings', { params })
  return {
    data: res.data?.data ?? [],
    meta: res.data?.meta ?? { total: 0, page: 1, limit: 10, totalPages: 0 },
  }
}

export const updateAgency = async (id: number, data: Partial<Agency>): Promise<Agency> => {
  const res = await apiClient.put(`/agencies/${id}`, data)
  return res.data?.data
}

export const verifyAgency = async (id: number): Promise<Agency> => {
  const res = await apiClient.post(`/agencies/${id}/verify`)
  return res.data?.data
}
