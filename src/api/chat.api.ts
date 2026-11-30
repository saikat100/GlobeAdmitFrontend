import apiClient from './client'
import type { Chat, ChatMessage } from '@/types'

export const getMyChats = async (): Promise<Chat[]> => {
  const res = await apiClient.get<{ data: Chat[] }>('/chats/my')
  return res.data?.data ?? []
}

export const getAgencyChats = async (): Promise<Chat[]> => {
  const res = await apiClient.get<{ data: Chat[] }>('/chats/agency')
  return res.data?.data ?? []
}

export const getOrCreateChat = async (bookingId: number): Promise<Chat> => {
  const res = await apiClient.post<{ data: Chat }>(`/chats/booking/${bookingId}`)
  return res.data.data
}

export interface PaginatedMessages {
  data: ChatMessage[]
  meta: { total: number; page: number; limit: number; totalPages: number }
}

export const getChatMessages = async (
  chatId: number,
  params: { page?: number; limit?: number } = {}
): Promise<PaginatedMessages> => {
  const res = await apiClient.get<PaginatedMessages>(`/chats/${chatId}/messages`, { params })
  return {
    data: res.data?.data ?? [],
    meta: res.data?.meta ?? { total: 0, page: 1, limit: 50, totalPages: 0 },
  }
}

export const sendChatMessage = async (chatId: number, content: string): Promise<ChatMessage> => {
  const res = await apiClient.post<{ data: ChatMessage }>(`/chats/${chatId}/messages`, { content })
  return res.data.data
}

export const markChatRead = async (chatId: number): Promise<void> => {
  await apiClient.patch(`/chats/${chatId}/read`)
}
