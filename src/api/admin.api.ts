import apiClient from './client'
import type {
  User,
  Agency,
  Booking,
  Service,
  Blog,
  Banner,
  PaginatedResponse,
  ApiResponse,
} from '@/types'

// ─── Shared Query Params ──────────────────────────────────────────────────────

interface PaginationParams {
  page?: number
  limit?: number
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

export interface AdminDashboardStats {
  totalUsers: number
  totalAgencies: number
  totalBookings: number
  totalRevenue: number
}

export interface AdminDashboardData {
  stats: AdminDashboardStats
  userGrowth: { month: string; users: number }[]
  revenueChart: { month: string; revenue: number }[]
  pendingVerifications: Agency[]
  recentBookings: Booking[]
}

export const getAdminDashboard = () =>
  apiClient
    .get<ApiResponse<AdminDashboardData>>('/admin/dashboard')
    .then((r) => r.data.data!)

// ─── Users ────────────────────────────────────────────────────────────────────

export interface AdminUsersParams extends PaginationParams {
  search?: string
  role?: string
  isActive?: boolean
}

export const getAdminUsers = (params: AdminUsersParams = {}) =>
  apiClient.get<PaginatedResponse<User>>('/admin/users', { params }).then((r) => r.data)

export const updateUserStatus = (userId: number, isActive: boolean) =>
  apiClient
    .patch<ApiResponse<User>>(`/admin/users/${userId}/status`, { isActive })
    .then((r) => r.data.data!)

// ─── Agencies ─────────────────────────────────────────────────────────────────

export interface AdminAgenciesParams extends PaginationParams {
  search?: string
  isVerified?: boolean
}

export const getAdminAgencies = (params: AdminAgenciesParams = {}) =>
  apiClient.get<PaginatedResponse<Agency>>('/admin/agencies', { params }).then((r) => r.data)

// Toggles the agency's isVerified flag (single endpoint, no separate unverify route).
export const toggleAgencyVerification = (agencyId: number) =>
  apiClient.post<ApiResponse<Agency>>(`/agencies/${agencyId}/verify`).then((r) => r.data.data!)

// ─── Bookings ─────────────────────────────────────────────────────────────────

export interface AdminBookingsParams extends PaginationParams {
  status?: string
  dateFrom?: string
  dateTo?: string
}

export const getAdminBookings = (params: AdminBookingsParams = {}) =>
  apiClient.get<PaginatedResponse<Booking>>('/admin/bookings', { params }).then((r) => r.data)

// ─── Services ─────────────────────────────────────────────────────────────────

export interface AdminServicesParams extends PaginationParams {
  search?: string
  categoryId?: number
}

export const getAdminServices = (params: AdminServicesParams = {}) =>
  apiClient.get<PaginatedResponse<Service>>('/admin/services', { params }).then((r) => r.data)

export const toggleFeatured = (serviceId: number, isFeatured: boolean) =>
  apiClient
    .patch<ApiResponse<Service>>(`/services/${serviceId}/featured`, { isFeatured })
    .then((r) => r.data.data!)

export const toggleServiceActive = (serviceId: number, isActive: boolean) =>
  apiClient
    .patch<ApiResponse<Service>>(`/services/${serviceId}/active`, { isActive })
    .then((r) => r.data.data!)

// ─── Blogs ────────────────────────────────────────────────────────────────────

export interface AdminBlogsParams extends PaginationParams {
  status?: string
}

export type BlogCreatePayload = {
  title: string
  excerpt?: string
  content: string
  thumbnail?: string
  status: import('@/types').BlogStatus
}

export const getAdminBlogs = (params: AdminBlogsParams = {}) =>
  apiClient.get<PaginatedResponse<Blog>>('/blogs/admin/all', { params }).then((r) => r.data)

export const createBlog = (data: BlogCreatePayload) =>
  apiClient.post<ApiResponse<Blog>>('/blogs', data).then((r) => r.data.data!)

export const updateBlog = (blogId: number, data: Partial<BlogCreatePayload>) =>
  apiClient.patch<ApiResponse<Blog>>(`/blogs/${blogId}`, data).then((r) => r.data.data!)

export const deleteBlog = (blogId: number) =>
  apiClient.delete<ApiResponse<void>>(`/blogs/${blogId}`).then((r) => r.data.data!)

// No dedicated publish/unpublish routes exist — both go through the generic update endpoint.
export const publishBlog = (blogId: number) =>
  apiClient.patch<ApiResponse<Blog>>(`/blogs/${blogId}`, { status: 'PUBLISHED' }).then((r) => r.data.data!)

export const unpublishBlog = (blogId: number) =>
  apiClient.patch<ApiResponse<Blog>>(`/blogs/${blogId}`, { status: 'DRAFT' }).then((r) => r.data.data!)

// ─── Banners ──────────────────────────────────────────────────────────────────

export type BannerPayload = {
  title: string
  subtitle?: string
  image: string
  link?: string
  position: string
  isActive: boolean
  sortOrder: number
}

export const getAdminBanners = () =>
  apiClient.get<ApiResponse<Banner[]>>('/banners').then((r) => r.data.data ?? [])

export const createBanner = (data: BannerPayload) =>
  apiClient.post<ApiResponse<Banner>>('/banners', data).then((r) => r.data.data!)

export const updateBanner = (bannerId: number, data: Partial<BannerPayload>) =>
  apiClient.patch<ApiResponse<Banner>>(`/banners/${bannerId}`, data).then((r) => r.data.data!)

export const deleteBanner = (bannerId: number) =>
  apiClient.delete<ApiResponse<void>>(`/banners/${bannerId}`).then((r) => r.data.data!)

// No dedicated toggle route — goes through the generic update endpoint.
export const toggleBannerActive = (bannerId: number, isActive: boolean) =>
  apiClient
    .patch<ApiResponse<Banner>>(`/banners/${bannerId}`, { isActive })
    .then((r) => r.data.data!)
