import { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import { Send, MessageSquare, Building2 } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { useAuth } from '@/context/AuthContext'
import { StatusBadge } from '@/components/dashboard/StatusBadge'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { getBookings } from '@/api/booking.api'
import { getMyChats, getOrCreateChat, getChatMessages, sendChatMessage, markChatRead } from '@/api/chat.api'
import type { Booking, Chat, ChatMessage } from '@/types'
import { formatDate, cn } from '@/lib/utils'

// ─── Sub-components ───────────────────────────────────────────────────────────

function ConversationListItem({
  booking,
  chat,
  isActive,
  onSelect,
  currentUserId,
}: {
  booking: Booking
  chat?: Chat
  isActive: boolean
  onSelect: () => void
  currentUserId: number
}) {
  const agencyName = booking.agency?.name ?? 'Agency'
  const agencyLogo = booking.agency?.logo
  const lastMessage = chat?.lastMessage

  return (
    <button
      onClick={onSelect}
      className={cn(
        'w-full text-left px-4 py-3 border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors duration-150',
        isActive && 'bg-indigo-50 hover:bg-indigo-50'
      )}
    >
      <div className="flex items-start gap-3">
        {/* Avatar */}
        {agencyLogo ? (
          <img
            src={agencyLogo}
            alt={agencyName}
            className="w-10 h-10 rounded-full object-cover border border-slate-200 flex-shrink-0"
          />
        ) : (
          <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
            <Building2 className="w-5 h-5 text-indigo-500" />
          </div>
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-1">
            <p
              className={cn(
                'text-sm font-semibold truncate',
                isActive ? 'text-indigo-900' : 'text-slate-900'
              )}
            >
              {booking.service?.title ?? 'Service'}
            </p>
            {lastMessage && (
              <span className="text-xs text-slate-400 flex-shrink-0">
                {formatDate(lastMessage.createdAt)}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 truncate mt-0.5">{agencyName}</p>
          <p className="text-xs text-slate-400 truncate mt-0.5">
            {lastMessage
              ? `${lastMessage.senderId === currentUserId ? 'You: ' : ''}${lastMessage.content ?? ''}`
              : 'No messages yet'}
          </p>
        </div>
      </div>
    </button>
  )
}

function MessageBubble({
  message,
  isMine,
}: {
  message: ChatMessage
  isMine: boolean
}) {
  return (
    <div className={cn('flex', isMine ? 'justify-end' : 'justify-start')}>
      <div
        className={cn(
          'max-w-[70%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed',
          isMine
            ? 'bg-indigo-600 text-white rounded-br-sm'
            : 'bg-slate-100 text-slate-800 rounded-bl-sm'
        )}
      >
        <p>{message.content}</p>
        <p
          className={cn(
            'text-xs mt-1',
            isMine ? 'text-indigo-200 text-right' : 'text-slate-400 text-left'
          )}
        >
          {new Date(message.createdAt).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </p>
      </div>
    </div>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function Messages() {
  const { user } = useAuth()
  const currentUserId = user?.id ?? 0

  const [selectedBookingId, setSelectedBookingId] = useState<number | null>(null)
  const [messageText, setMessageText] = useState('')
  const [sendingMessage, setSendingMessage] = useState(false)
  const [chatMessages, setChatMessages] = useState<Record<number, ChatMessage[]>>({})
  const [loadingMessages, setLoadingMessages] = useState(false)
  // Maps bookingId -> resolved chatId, once known (from the chats list or lazily created)
  const [resolvedChatIds, setResolvedChatIds] = useState<Record<number, number>>({})

  const messagesEndRef = useRef<HTMLDivElement>(null)

  const { data: bookingsResp, loading: bookingsLoading } = useApi<{ data: Booking[] }>(
    () => getBookings({ limit: 100 }),
    { immediate: true }
  )
  const { data: chatsData, loading: chatsLoading } = useApi<Chat[]>(getMyChats, {
    immediate: true,
  })

  const bookings: Booking[] = bookingsResp?.data ?? []
  const chats: Chat[] = chatsData ?? []
  const chatByBookingId = useMemo(() => {
    const map: Record<number, Chat> = {}
    for (const c of chats) map[c.bookingId] = c
    return map
  }, [chats])

  const selectedBooking = bookings.find((b) => b.id === selectedBookingId) ?? null
  const selectedChatId = selectedBookingId !== null ? resolvedChatIds[selectedBookingId] : undefined

  const loadMessages = useCallback(async (chatId: number) => {
    setLoadingMessages(true)
    const result = await getChatMessages(chatId, { limit: 100 })
    // Backend returns newest-first; display oldest-to-newest.
    setChatMessages((prev) => ({ ...prev, [chatId]: [...result.data].reverse() }))
    setLoadingMessages(false)
    markChatRead(chatId).catch(() => null)
  }, [])

  const handleSelectBooking = useCallback(
    async (bookingId: number) => {
      setSelectedBookingId(bookingId)
      const existingChatId = resolvedChatIds[bookingId] ?? chatByBookingId[bookingId]?.id
      if (existingChatId) {
        setResolvedChatIds((prev) => ({ ...prev, [bookingId]: existingChatId }))
        loadMessages(existingChatId)
        return
      }
      // No chat exists yet for this booking — create it on demand.
      setLoadingMessages(true)
      const chat = await getOrCreateChat(bookingId)
      setResolvedChatIds((prev) => ({ ...prev, [bookingId]: chat.id }))
      loadMessages(chat.id)
    },
    [resolvedChatIds, chatByBookingId, loadMessages]
  )

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [selectedChatId, chatMessages[selectedChatId ?? -1]?.length])

  const handleSend = async () => {
    const content = messageText.trim()
    if (!content || !selectedChatId) return
    setSendingMessage(true)
    setMessageText('')
    try {
      const sent = await sendChatMessage(selectedChatId, content)
      setChatMessages((prev) => ({
        ...prev,
        [selectedChatId]: [...(prev[selectedChatId] ?? []), sent],
      }))
    } finally {
      setSendingMessage(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const loading = bookingsLoading || chatsLoading

  return (
    <div className="space-y-0">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Messages</h1>
        <p className="text-sm text-slate-500 mt-1">Chat with agencies about your bookings</p>
      </div>

      {/* Two-panel layout */}
      <div className="flex rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden" style={{ height: 'calc(100vh - 240px)', minHeight: 480 }}>
        {/* Left panel — conversation list */}
        <div className="w-80 flex-shrink-0 border-r border-slate-200 flex flex-col">
          <div className="px-4 py-3 border-b border-slate-100">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Conversations
            </p>
          </div>
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="p-4 space-y-3 animate-pulse">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-200" />
                    <div className="flex-1 space-y-1.5 py-1">
                      <div className="h-3 bg-slate-200 rounded w-3/4" />
                      <div className="h-2.5 bg-slate-100 rounded w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : bookings.length === 0 ? (
              <div className="p-6 text-center">
                <MessageSquare className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="text-xs text-slate-400">No bookings yet</p>
              </div>
            ) : (
              bookings.map((booking) => (
                <ConversationListItem
                  key={booking.id}
                  booking={booking}
                  chat={chatByBookingId[booking.id]}
                  isActive={selectedBookingId === booking.id}
                  onSelect={() => handleSelectBooking(booking.id)}
                  currentUserId={currentUserId}
                />
              ))
            )}
          </div>
        </div>

        {/* Right panel */}
        <div className="flex-1 flex flex-col min-w-0">
          {selectedBooking === null ? (
            // Empty state
            <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center p-8">
              <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center">
                <MessageSquare className="w-8 h-8 text-slate-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-700">Select a conversation</p>
                <p className="text-xs text-slate-400 mt-1">
                  Choose a booking from the list to start messaging
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="px-5 py-3 border-b border-slate-100 flex items-center gap-3">
                {selectedBooking.agency?.logo ? (
                  <img
                    src={selectedBooking.agency.logo}
                    alt={selectedBooking.agency.name}
                    className="w-9 h-9 rounded-full object-cover border border-slate-200"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
                    <Building2 className="w-4 h-4 text-indigo-500" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {selectedBooking.service?.title ?? 'Service'}
                  </p>
                  <p className="text-xs text-slate-500 truncate">
                    {selectedBooking.agency?.name}
                  </p>
                </div>
                <StatusBadge status={selectedBooking.status} />
              </div>

              {/* Messages area */}
              <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2">
                {loadingMessages ? (
                  <div className="flex-1 flex items-center justify-center">
                    <span className="inline-block w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : !selectedChatId || (chatMessages[selectedChatId] ?? []).length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center py-10 text-center">
                    <MessageSquare className="w-8 h-8 text-slate-300 mb-2" />
                    <p className="text-xs text-slate-400">No messages yet. Start the conversation!</p>
                  </div>
                ) : (
                  (chatMessages[selectedChatId] ?? []).map((msg) => (
                    <MessageBubble
                      key={msg.id}
                      message={msg}
                      isMine={msg.senderId === currentUserId}
                    />
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Message input */}
              <div className="px-4 py-3 border-t border-slate-100 flex items-end gap-2">
                <div className="flex-1">
                  <Input
                    placeholder="Type a message…"
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    onKeyDown={handleKeyDown}
                    disabled={sendingMessage}
                  />
                </div>
                <Button
                  size="md"
                  onClick={handleSend}
                  disabled={!messageText.trim() || sendingMessage || !selectedChatId}
                  isLoading={sendingMessage}
                  className="flex-shrink-0"
                  leftIcon={!sendingMessage ? <Send className="w-4 h-4" /> : undefined}
                >
                  Send
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
