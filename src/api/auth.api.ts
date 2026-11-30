import apiClient from './client'
import type { User } from '@/types'

export interface AuthResponse {
  user: User
  accessToken: string
  refreshToken: string
}

export async function login(credentials: { email: string; password: string }): Promise<AuthResponse> {
  const res = await apiClient.post('/auth/login', credentials)
  // backend: { success, data: { user, accessToken, refreshToken } }
  return res.data.data
}

export async function register(data: {
  name: string
  email: string
  password: string
  role?: string
  phone?: string
  agencyName?: string
}): Promise<AuthResponse> {
  const res = await apiClient.post('/auth/register', data)
  return res.data.data
}

export async function logout(): Promise<void> {
  await apiClient.post('/auth/logout').catch(() => null)
}

export async function getMe(): Promise<User> {
  const res = await apiClient.get('/auth/me')
  // backend: { success, data: { user } }
  return res.data.data?.user ?? res.data.data
}

export async function refreshToken(token: string): Promise<{ accessToken: string }> {
  const res = await apiClient.post('/auth/refresh', { refreshToken: token })
  return res.data.data
}

export async function forgotPassword(email: string): Promise<void> {
  await apiClient.post('/auth/forgot-password', { email })
}

export async function resetPassword(token: string, password: string): Promise<void> {
  await apiClient.post('/auth/reset-password', { token, password })
}
