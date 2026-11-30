// ─── Enums ────────────────────────────────────────────────────────────────────

export type UserRole = 'USER' | 'AGENCY' | 'ADMIN'

export type BookingStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'REFUNDED'
  | 'REJECTED'

export type BookingPriority = 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT'

export type PaymentMethod = 'CASH' | 'BANK_TRANSFER' | 'MOBILE_BANKING' | 'CARD' | 'ONLINE'

export type PaymentStatus = 'PENDING' | 'PAID' | 'COMPLETED' | 'FAILED' | 'REFUNDED' | 'PARTIALLY_REFUNDED'

export type PriceType = 'FIXED' | 'HOURLY' | 'CUSTOM' | 'STARTING_FROM' | 'PER_PERSON' | 'NEGOTIABLE'

export type BlogStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'

// ─── Core Entities ────────────────────────────────────────────────────────────

export interface Agency {
  id: number
  userId: number
  name: string
  slug: string
  description?: string
  logo?: string
  coverImage?: string
  address?: string
  city?: string
  country?: string
  phone?: string
  email?: string
  website?: string
  isVerified: boolean
  isActive: boolean
  rating: number
  totalReviews: number
  totalBookings: number
  createdAt: string
}

export interface User {
  id: number
  name: string
  email: string
  phone?: string
  avatar?: string
  role: UserRole
  isActive: boolean
  isEmailVerified: boolean
  agency?: Agency
  createdAt: string
  unreadNotifications?: number
}

export interface ServiceCategory {
  id: number
  name: string
  slug: string
  icon?: string
  description?: string
  sortOrder: number
  isActive: boolean
  _count?: {
    services: number
  }
}

export interface Service {
  id: number
  agencyId: number
  categoryId: number
  title: string
  slug: string
  description: string
  features?: string[]
  requirements?: string[]
  price: number
  priceType: PriceType
  currency: string
  duration?: number
  durationUnit?: string
  thumbnail?: string
  isFeatured: boolean
  isActive: boolean
  totalBookings: number
  rating: number
  totalReviews: number
  agency?: Agency
  category?: ServiceCategory
  createdAt: string
}

export interface Payment {
  id: number
  bookingId: number
  userId: number
  amount: number
  currency: string
  method: PaymentMethod
  status: PaymentStatus
  transactionId?: string
  paidAt?: string
}

export interface BookingDocument {
  id: number
  bookingId: number
  userId: number
  name: string
  fileUrl: string
  fileType: string
  fileSize?: number
  isRequired: boolean
  uploadedAt: string
}

export interface Booking {
  id: number
  userId: number
  agencyId: number
  serviceId: number
  bookingNumber: string
  status: BookingStatus
  priority: BookingPriority
  totalAmount: number
  currency: string
  notes?: string
  scheduledDate?: string
  completedAt?: string
  cancelledAt?: string
  cancellationReason?: string
  user?: User
  agency?: Agency
  service?: Service
  payment?: Payment
  documents?: BookingDocument[]
  createdAt: string
}

export interface ChatMessage {
  id: number
  chatId: number
  senderId: number
  senderType: 'USER' | 'AGENCY' | 'ADMIN'
  content?: string
  fileUrl?: string
  fileType?: string
  isRead: boolean
  readAt?: string
  createdAt: string
  sender?: Pick<User, 'id' | 'name' | 'avatar'>
}

export interface Chat {
  id: number
  bookingId: number
  userId: number
  agencyId: number
  isActive: boolean
  createdAt: string
  updatedAt: string
  booking?: {
    id: number
    bookingNumber: string
    status: BookingStatus
    service: { id: number; title: string; thumbnail?: string }
  }
  agency?: { id: number; name: string; logo?: string }
  lastMessage?: ChatMessage | null
}

export interface Review {
  id: number
  bookingId: number
  userId: number
  agencyId: number
  serviceId: number
  rating: number
  comment?: string
  reply?: string
  repliedAt?: string
  isPublished: boolean
  user?: Pick<User, 'name' | 'avatar'>
  createdAt: string
}

export interface Notification {
  id: number
  userId: number
  type: string
  title: string
  message: string
  data?: Record<string, unknown>
  isRead: boolean
  readAt?: string
  createdAt: string
}

export interface Blog {
  id: number
  authorId: number
  title: string
  slug: string
  excerpt?: string
  content: string
  thumbnail?: string
  status: BlogStatus
  publishedAt?: string
  author?: Pick<User, 'name' | 'avatar'>
  createdAt: string
}

export interface Banner {
  id: number
  title: string
  subtitle?: string
  image: string
  link?: string
  position: string
  isActive: boolean
  sortOrder: number
}

// ─── API Response Shapes ──────────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean
  message: string
  data?: T
}

export interface PaginatedResponse<T> {
  success: boolean
  data: T[]
  meta: {
    total: number
    page: number
    limit: number
    totalPages: number
  }
}

