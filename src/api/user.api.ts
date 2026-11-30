import apiClient from './client'
import type { User } from '@/types'

export const getProfile = async (): Promise<User> => {
  const res = await apiClient.get('/users/profile')
  return res.data?.data
}

export const updateProfile = async (data: { name?: string; phone?: string }): Promise<User> => {
  const res = await apiClient.put('/users/profile', data)
  return res.data?.data
}

export const getDashboard = async (): Promise<any> => {
  const res = await apiClient.get('/users/dashboard')
  return res.data?.data
}
