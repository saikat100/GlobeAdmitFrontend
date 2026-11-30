import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  Star,
  BadgeCheck,
  Check,
  AlertCircle,
  MapPin,
  Clock,
  Calendar,
  MessageSquare,
  ChevronRight,
  Loader2,
} from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { useBooking } from '@/hooks/useBooking'
import { useAuth } from '@/context/AuthContext'
import { getServiceBySlug } from '@/api/service.api'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { cn, formatCurrency, formatDate } from '@/lib/utils'
import type { Service, Review } from '@/types'
import { PriceType } from '@/types'

// ─── Star Rating ───────────────────────────────────────────────────────────────

function StarRating({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'md' | 'lg' }) {
  const cls = size === 'lg' ? 'w-5 h-5' : size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5'
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          className={cn(cls, s <= Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'fill-slate-200 text-slate-200')}
        />
      ))}
    </div>
  )
}

// ─── Price Type Label ─────────────────────────────────────────────────────────

const PRICE_TYPE_LABEL: Record<PriceType, string> = {
  ['FIXED']: 'Fixed price',
  ['HOURLY']: 'Per hour',
  ['CUSTOM']: 'Custom quote',
  ['STARTING_FROM']: 'Starting from',
  ['PER_PERSON']: 'Per person',
  ['NEGOTIABLE']: 'Negotiable',
}

// ─── Tab Type ──────────────────────────────────────────────────────────────────

type Tab = 'overview' | 'requirements' | 'reviews'

// ─── Skeleton Layout ──────────────────────────────────────────────────────────

function ServiceDetailSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-pulse">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="aspect-video w-full rounded-2xl bg-slate-200" />
          <div className="h-8 bg-slate-200 rounded w-3/4" />
          <div className="h-4 bg-slate-200 rounded w-1/2" />
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-3 bg-slate-200 rounded" />
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <div className="h-10 bg-slate-200 rounded w-1/2" />
            <div className="h-3 bg-slate-200 rounded w-1/3" />
            <div className="h-12 bg-slate-200 rounded" />
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Review Item ──────────────────────────────────────────────────────────────

function ReviewItem({ review }: { review: Review }) {
  const initials = review.user?.name
    ? review.user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'U'

  return (
    <div className="border-b border-slate-100 last:border-0 py-5">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-400 to-indigo-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0 overflow-hidden">
          {review.user?.avatar ? (
            <img src={review.user.avatar} alt={review.user.name} className="w-full h-full object-cover" />
          ) : (
            initials
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-sm font-semibold text-slate-900 truncate">
              {review.user?.name ?? 'Anonymous'}
            </span>
            <span className="text-xs text-slate-400 flex-shrink-0">{formatDate(review.createdAt)}</span>
          </div>
          <StarRating rating={review.rating} size="sm" />
          {review.comment && (
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">{review.comment}</p>
          )}
          {review.reply && (
            <div className="mt-3 ml-3 pl-3 border-l-2 border-indigo-200">
              <div className="flex items-center gap-1.5 mb-1">
                <MessageSquare className="w-3.5 h-3.5 text-indigo-500" />
                <span className="text-xs font-semibold text-indigo-600">Agency reply</span>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">{review.reply}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── Component ─────────────────────────────────────────────────────────────────

export default function ServiceDetail() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const { createBooking, loading: bookingLoading, error: bookingError } = useBooking()
  const [activeTab, setActiveTab] = useState<Tab>('overview')
  const [bookingNotes, setBookingNotes] = useState('')
  const [bookingSuccess, setBookingSuccess] = useState(false)

  const { data, loading, error } = useApi<Service>(
    () => getServiceBySlug(slug!),
    { immediate: true, deps: [slug] }
  )

  const service = data

  const handleBook = async () => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    if (!service) return
    const booking = await createBooking({ serviceId: service.id, notes: bookingNotes })
    if (booking) {
      setBookingSuccess(true)
      navigate('/dashboard/bookings')
    }
  }

  if (loading) return <ServiceDetailSkeleton />

  if (error || !service) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-500 mb-4">{error ?? 'Service not found.'}</p>
          <Link to="/services">
            <Button variant="outline">Browse Services</Button>
          </Link>
        </div>
      </div>
    )
  }

  const TABS: { id: Tab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'requirements', label: 'Requirements' },
    { id: 'reviews', label: `Reviews (${service.totalReviews})` },
  ]

  return (
    <div className="min-h-screen bg-slate-50 pt-20">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <nav className="flex items-center gap-1.5 text-sm text-slate-500">
            <Link to="/" className="hover:text-indigo-600 transition-colors">Home</Link>
            <ChevronRight className="w-4 h-4" />
            <Link to="/services" className="hover:text-indigo-600 transition-colors">Services</Link>
            {service.category && (
              <>
                <ChevronRight className="w-4 h-4" />
                <Link
                  to={`/services?categoryId=${service.category.id}`}
                  className="hover:text-indigo-600 transition-colors"
                >
                  {service.category.name}
                </Link>
              </>
            )}
            <ChevronRight className="w-4 h-4" />
            <span className="text-slate-800 font-medium truncate max-w-xs">{service.title}</span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* ── Left Column ── */}
          <div className="lg:col-span-2 space-y-6">
            {/* Hero image */}
            <div className="aspect-video w-full rounded-2xl overflow-hidden bg-indigo-100">
              {service.thumbnail ? (
                <img
                  src={service.thumbnail}
                  alt={service.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center">
                  <span className="text-indigo-300 text-7xl font-bold select-none">
                    {service.agency?.name?.charAt(0).toUpperCase() ?? 'S'}
                  </span>
                </div>
              )}
            </div>

            {/* Title */}
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                {service.isFeatured && <Badge variant="indigo">Featured</Badge>}
                {service.category && <Badge variant="default">{service.category.name}</Badge>}
              </div>
              <h1 className="text-2xl md:text-3xl font-bold text-slate-900 leading-snug">
                {service.title}
              </h1>
            </div>

            {/* Agency info row */}
            {service.agency && (
              <Link
                to={`/agencies/${service.agency.slug}`}
                className="flex items-center gap-3 p-4 bg-white rounded-xl border border-slate-200 hover:border-indigo-200 hover:shadow-sm transition-all group"
              >
                <div className="w-12 h-12 rounded-xl border border-slate-200 overflow-hidden flex items-center justify-center bg-indigo-600 flex-shrink-0">
                  {service.agency.logo ? (
                    <img src={service.agency.logo} alt={service.agency.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-white text-lg font-bold">
                      {service.agency.name.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors truncate">
                      {service.agency.name}
                    </span>
                    {service.agency.isVerified && (
                      <BadgeCheck className="w-4 h-4 text-indigo-500 flex-shrink-0" />
                    )}
                  </div>
                  {(service.agency.city || service.agency.country) && (
                    <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                      <MapPin className="w-3 h-3" />
                      <span>{[service.agency.city, service.agency.country].filter(Boolean).join(', ')}</span>
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span className="text-sm font-semibold text-slate-700">
                    {service.agency.rating.toFixed(1)}
                  </span>
                  <span className="text-xs text-slate-400">({service.agency.totalReviews})</span>
                </div>
              </Link>
            )}

            {/* Meta row */}
            <div className="flex flex-wrap gap-4 text-sm text-slate-500">
              <div className="flex items-center gap-1.5">
                <StarRating rating={service.rating} size="sm" />
                <span className="font-medium text-slate-700">{service.rating.toFixed(1)}</span>
                <span>({service.totalReviews} reviews)</span>
              </div>
              {service.duration && (
                <div className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4" />
                  <span>{service.duration} {service.durationUnit ?? 'days'}</span>
                </div>
              )}
              <div className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                <span>Listed {formatDate(service.createdAt)}</span>
              </div>
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              <div className="flex border-b border-slate-200">
                {TABS.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      'flex-1 py-3.5 text-sm font-medium transition-colors relative',
                      activeTab === tab.id
                        ? 'text-indigo-600'
                        : 'text-slate-500 hover:text-slate-800'
                    )}
                  >
                    {tab.label}
                    {activeTab === tab.id && (
                      <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 rounded-full" />
                    )}
                  </button>
                ))}
              </div>

              <div className="p-6">
                {/* Overview Tab */}
                {activeTab === 'overview' && (
                  <div className="space-y-5">
                    <p className="text-slate-600 leading-relaxed whitespace-pre-line">
                      {service.description}
                    </p>
                    {service.features && service.features.length > 0 && (
                      <div>
                        <h3 className="text-base font-semibold text-slate-900 mb-3">
                          What's Included
                        </h3>
                        <ul className="space-y-2.5">
                          {service.features.map((feature, i) => (
                            <li key={i} className="flex items-start gap-2.5">
                              <span className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                                <Check className="w-3 h-3 text-emerald-600" />
                              </span>
                              <span className="text-sm text-slate-700 leading-relaxed">{feature}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {/* Requirements Tab */}
                {activeTab === 'requirements' && (
                  <div className="space-y-3">
                    <p className="text-sm text-slate-500 mb-4">
                      Please have the following documents/items ready before booking.
                    </p>
                    {service.requirements && service.requirements.length > 0 ? (
                      <ul className="space-y-3">
                        {service.requirements.map((req, i) => (
                          <li key={i} className="flex items-start gap-2.5">
                            <span className="w-5 h-5 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                              <AlertCircle className="w-3 h-3 text-amber-600" />
                            </span>
                            <span className="text-sm text-slate-700 leading-relaxed">{req}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-slate-400 text-sm">No specific requirements listed.</p>
                    )}
                  </div>
                )}

                {/* Reviews Tab */}
                {activeTab === 'reviews' && (
                  <div>
                    {service.totalReviews === 0 ? (
                      <div className="text-center py-10 text-slate-400">
                        <Star className="w-10 h-10 mx-auto mb-3 text-slate-200" />
                        <p className="text-sm">No reviews yet. Be the first to book!</p>
                      </div>
                    ) : (
                      <div className="flex items-center gap-4 mb-6 p-4 bg-slate-50 rounded-xl">
                        <div className="text-center">
                          <div className="text-4xl font-bold text-slate-900">
                            {service.rating.toFixed(1)}
                          </div>
                          <StarRating rating={service.rating} size="md" />
                          <div className="text-xs text-slate-500 mt-1">
                            {service.totalReviews} {service.totalReviews === 1 ? 'review' : 'reviews'}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ── Right Sticky Card ── */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sticky top-24 space-y-5">
              {/* Price */}
              <div>
                <div className="text-3xl font-bold text-indigo-600">
                  {formatCurrency(service.price, service.currency)}
                </div>
                <div className="text-sm text-slate-500 mt-0.5">
                  {PRICE_TYPE_LABEL[service.priceType]}
                </div>
              </div>

              {/* Rating */}
              <div className="flex items-center gap-2 py-3 border-y border-slate-100">
                <StarRating rating={service.rating} size="md" />
                <span className="text-sm font-semibold text-slate-700">{service.rating.toFixed(1)}</span>
                <span className="text-xs text-slate-400">({service.totalReviews})</span>
              </div>

              {/* Duration */}
              {service.duration && (
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Clock className="w-4 h-4 text-slate-400" />
                  <span>
                    Estimated: <strong>{service.duration} {service.durationUnit ?? 'days'}</strong>
                  </span>
                </div>
              )}

              {/* Notes input */}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Additional Notes (optional)
                </label>
                <textarea
                  value={bookingNotes}
                  onChange={(e) => setBookingNotes(e.target.value)}
                  rows={3}
                  placeholder="Any specific requirements or questions..."
                  className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                />
              </div>

              {/* Error */}
              {bookingError && (
                <p className="text-red-600 text-sm bg-red-50 rounded-lg px-3 py-2">{bookingError}</p>
              )}

              {/* Book button */}
              <Button
                className="w-full"
                size="lg"
                onClick={handleBook}
                disabled={bookingLoading || bookingSuccess}
                isLoading={bookingLoading}
              >
                {bookingSuccess ? (
                  <>
                    <Check className="w-4 h-4" />
                    Booking Confirmed!
                  </>
                ) : (
                  'Book This Service'
                )}
              </Button>

              {!isAuthenticated && (
                <p className="text-xs text-slate-400 text-center">
                  You'll be asked to{' '}
                  <Link to="/login" className="text-indigo-600 hover:underline font-medium">
                    log in
                  </Link>{' '}
                  to complete your booking.
                </p>
              )}

              {/* Agency mini card */}
              {service.agency && (
                <div className="pt-4 border-t border-slate-100">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
                    Provided by
                  </p>
                  <Link
                    to={`/agencies/${service.agency.slug}`}
                    className="flex items-center gap-3 group"
                  >
                    <div className="w-10 h-10 rounded-xl overflow-hidden flex items-center justify-center bg-indigo-600 flex-shrink-0">
                      {service.agency.logo ? (
                        <img src={service.agency.logo} alt={service.agency.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-white text-sm font-bold">
                          {service.agency.name.charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1">
                        <span className="text-sm font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors truncate">
                          {service.agency.name}
                        </span>
                        {service.agency.isVerified && (
                          <BadgeCheck className="w-3.5 h-3.5 text-indigo-500 flex-shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-slate-500">
                        {service.agency.totalBookings} bookings completed
                      </p>
                    </div>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
