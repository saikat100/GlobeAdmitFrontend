import apiClient from './client'
import type { ServiceCategory } from '@/types'

export const getCategories = async (): Promise<ServiceCategory[]> => {
  const res = await apiClient.get('/categories')
  return res.data?.data ?? res.data ?? []
}
