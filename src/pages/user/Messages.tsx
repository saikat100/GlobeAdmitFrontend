import { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import { Send, MessageSquare, Building2, ArrowLeft } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { useAuth } from '@/context/AuthContext'
import { StatusBadge } from '@/components/dashboard/StatusBadge'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { getBookings } from '@/api/booking.api'
import { getMyChats, getOrCreateChat, getChatMessages, sendChatMessage, markChatRead } from '@/api/chat.api'
import type { Booking, Chat, ChatMessage } from '@/types'
import { formatDate, cn } from '@/lib/utils'
import { SafeImage } from '@/components/brand/Placeholders'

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
      aria-current={isActive ? 'true' : undefined}
      className={cn(
        'w-full border-b border-slate-100 px-4 py-3 text-left transition-colors duration-150 last:border-0 hover:bg-slate-50',
        isActive && 'bg-indigo-50 hover:bg-indigo-50'
      )}
    >
      <div className="flex items-start gap-3">
        <SafeImage src={agencyLogo} alt="" className="h-10 w-10 flex-shrink-0 rounded-md border border-slate-200 object-cover" fallback={<><span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-md bg-indigo-700 text-white">
            <Building2 className="h-5 w-5" aria-hidden="true" />
          </span></>} />

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-sm font-bold text-slate-900">{booking.service?.title ?? 'Service'}</p>
            {lastMessage && <span className="flex-shrink-0 text-xs text-slate-600">{formatDate(lastMessage.createdAt)}</span>}
          </div>
          <p className="mt-0.5 flex items-center gap-2 truncate text-xs text-slate-700">
            <span className="truncate">{agencyName}</span>
            <span className="font-code flex-shrink-0 text-slate-600">{booking.bookingNumber}</span>
          </p>
          <p className="mt-0.5 truncate text-xs text-slate-600">
            {lastMessage
              ? `${lastMessage.senderId === currentUserId ? 'You: ' : ''}${lastMessage.content ?? ''}`
              : 'No messages yet'}
          </p>
        </div>
      </div>
    </button>
  )
}

function MessageBubble({ message, isMine }: { message: ChatMessage; isMine: boolean }) {
  return (
    <div className={cn('flex', isMine ? 'justify-end' : 'justify-start')}>
      <div
        className={cn(
          'max-w-[85%] rounded-lg px-4 py-2.5 text-sm leading-relaxed sm:max-w-[70%]',
          isMine ? 'rounded-br-none bg-indigo-700 text-white' : 'rounded-bl-none bg-slate-100 text-slate-900'
        )}
      >
        <p className="whitespace-pre-wrap break-words">
          <span className="sr-only">{isMine ? 'You: ' : 'Agency: '}</span>
          {message.content}
        </p>
        <p className={cn('mt-1 text-xs', isMine ? 'text-right text-indigo-100' : 'text-left text-slate-600')}>
          {new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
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
    <div>
      <div className="mb-6 border-b border-slate-200 pb-5">
        <h1 className="op-title text-3xl text-slate-950 sm:text-4xl">Messages</h1>
        <p className="mt-1 text-sm text-slate-600">One thread per booking, with the agency handling it.</p>
      </div>

      <div
        className="flex overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card"
        style={{ height: 'calc(100vh - 240px)', minHeight: 480 }}
      >
        {/* Conversation list: hidden on phones while a thread is open */}
        <section
          aria-label="Conversations"
          className={cn(
            'w-full flex-shrink-0 flex-col border-r border-slate-200 md:flex md:w-80',
            selectedBooking ? 'hidden' : 'flex'
          )}
        >
          <h2 className="border-b border-slate-100 px-4 py-3 font-display text-xs font-bold uppercase tracking-wider text-slate-700">
            Conversations
          </h2>
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="space-y-3 p-4" role="status" aria-label="Loading conversations">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex gap-3">
                    <Skeleton className="h-10 w-10" />
                    <div className="flex-1 space-y-1.5 py-1">
                      <Skeleton className="h-3 w-3/4" />
                      <Skeleton className="h-2.5 w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : bookings.length === 0 ? (
              <EmptyState className="m-4" icon={MessageSquare} title="No conversations yet" description="Once you book a service, you can message the agency here." />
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
        </section>

        {/* Thread */}
        <section aria-label="Conversation" className={cn('min-w-0 flex-1 flex-col md:flex', selectedBooking ? 'flex' : 'hidden')}>
          {selectedBooking === null ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-md bg-slate-100 text-slate-600">
                <MessageSquare className="h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-bold text-slate-800">Select a conversation</p>
                <p className="mt-1 text-xs text-slate-600">Pick a booking from the list to read or send messages.</p>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3 sm:px-5">
                <Button variant="ghost-neutral" size="icon" className="md:hidden" onClick={() => setSelectedBookingId(null)} aria-label="Back to conversations">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-slate-900">{selectedBooking.service?.title ?? 'Service'}</p>
                  <p className="truncate text-xs text-slate-600">
                    {selectedBooking.agency?.name} <span className="font-code">{selectedBooking.bookingNumber}</span>
                  </p>
                </div>
                <StatusBadge status={selectedBooking.status} />
              </div>

              <div className="flex flex-1 flex-col gap-2 overflow-y-auto p-4" role="log" aria-live="polite" aria-label="Messages">
                {loadingMessages ? (
                  <div className="flex flex-1 items-center justify-center" role="status">
                    <span className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent motion-reduce:animate-none" />
                    <span className="sr-only">Loading messages</span>
                  </div>
                ) : !selectedChatId || (chatMessages[selectedChatId] ?? []).length === 0 ? (
                  <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
                    <p className="text-sm text-slate-700">No messages yet. Say hello and ask what the agency needs from you.</p>
                  </div>
                ) : (
                  (chatMessages[selectedChatId] ?? []).map((msg) => (
                    <MessageBubble key={msg.id} message={msg} isMine={msg.senderId === currentUserId} />
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              <form
                className="flex items-end gap-2 border-t border-slate-100 px-4 py-3"
                onSubmit={(e) => {
                  e.preventDefault()
                  handleSend()
                }}
              >
                <div className="flex-1">
                  <label htmlFor="message-input" className="sr-only">Message</label>
                  <Input
                    id="message-input"
                    placeholder="Type a message"
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    onKeyDown={handleKeyDown}
                    disabled={sendingMessage}
                    autoComplete="off"
                  />
                </div>
                <Button
                  type="submit"
                  disabled={!messageText.trim() || sendingMessage || !selectedChatId}
                  isLoading={sendingMessage}
                  className="flex-shrink-0"
                  leftIcon={!sendingMessage ? <Send className="h-4 w-4" /> : undefined}
                >
                  Send
                </Button>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  )
}
