import { SafeImage, InitialsTag, CodeTile } from '@/components/brand/Placeholders'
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
  ChevronRight,
  SearchX,
} from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { useBooking } from '@/hooks/useBooking'
import { useAuth } from '@/context/AuthContext'
import { getServiceBySlug } from '@/api/service.api'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { ReviewList } from '@/components/common/ReviewList'
import { EmptyState } from '@/components/ui/EmptyState'
import { cn, formatCurrency, formatDate, categoryCode } from '@/lib/utils'
import type { Service } from '@/types'
import { PriceType } from '@/types'

// ─── Star Rating ───────────────────────────────────────────────────────────────

function StarRating({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'md' | 'lg' }) {
  const cls = size === 'lg' ? 'h-5 w-5' : size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5'
  return (
    <div className="flex items-center gap-0.5" role="img" aria-label={`Rated ${rating.toFixed(1)} out of 5`}>
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          aria-hidden="true"
          className={cn(cls, s <= Math.round(rating) ? 'fill-purple-500 text-purple-600' : 'fill-slate-100 text-slate-400')}
        />
      ))}
    </div>
  )
}

const PRICE_TYPE_LABEL: Record<PriceType, string> = {
  ['FIXED']: 'Fixed price',
  ['HOURLY']: 'Per hour',
  ['CUSTOM']: 'Custom quote',
  ['STARTING_FROM']: 'Starting from',
  ['PER_PERSON']: 'Per person',
  ['NEGOTIABLE']: 'Negotiable',
}

type Tab = 'overview' | 'requirements' | 'reviews'

function ServiceDetailSkeleton() {
  return (
    <div role="status" aria-label="Loading service" className="min-h-screen bg-slate-50">
      <div className="bg-indigo-700 pb-12 pt-32">
        <div className="mx-auto max-w-7xl space-y-4 px-4 sm:px-6 lg:px-8">
          <Skeleton className="h-4 w-48 bg-indigo-600" />
          <Skeleton className="h-14 w-3/4 bg-indigo-600" />
        </div>
      </div>
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-3 lg:px-8">
        <div className="space-y-4 lg:col-span-2">
          <Skeleton className="aspect-video w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </div>
        <Skeleton className="h-80 w-full" />
      </div>
    </div>
  )
}

function AgencyMark({ name, logo, className }: { name: string; logo?: string | null; className?: string }) {
  return (
    <div className={cn('flex-shrink-0', className)}>
      <SafeImage src={logo} className="h-full w-full rounded-sm object-cover" fallback={<InitialsTag name={name} />} />
    </div>
  )
}

export default function ServiceDetail() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const { createBooking, loading: bookingLoading, error: bookingError } = useBooking()
  const [activeTab, setActiveTab] = useState<Tab>('overview')
  const [bookingNotes, setBookingNotes] = useState('')
  const [bookingSuccess, setBookingSuccess] = useState(false)

  const { data, loading, error } = useApi<Service>(() => getServiceBySlug(slug!), { immediate: true, deps: [slug] })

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
      <div className="min-h-screen bg-slate-50 px-4 pb-16 pt-32">
        <div className="mx-auto max-w-xl">
          <EmptyState
            icon={SearchX}
            title="Service not found"
            description={error ?? 'This service may have been removed or the link is incorrect.'}
          />
          <div className="mt-4 text-center">
            <Link to="/services" className="inline-flex min-h-11 items-center font-semibold text-indigo-700 underline underline-offset-4">
              Browse all services
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const code = categoryCode(service.category)
  const TABS: { id: Tab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'requirements', label: 'Requirements' },
    { id: 'reviews', label: `Reviews (${service.totalReviews})` },
  ]
  const crumb = 'inline-flex min-h-11 items-center font-semibold text-white underline decoration-white/50 underline-offset-4 hover:decoration-white lg:min-h-0'

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Cobalt header */}
      <div className="on-ground bg-indigo-700 pb-10 pt-28 text-white sm:pt-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1.5 text-sm">
              <li><Link to="/" className={crumb}>Home</Link></li>
              <li aria-hidden="true"><ChevronRight className="h-4 w-4 text-indigo-100" /></li>
              <li><Link to="/services" className={crumb}>Services</Link></li>
              {service.category && (
                <>
                  <li aria-hidden="true"><ChevronRight className="h-4 w-4 text-indigo-100" /></li>
                  <li>
                    <Link to={`/services?categoryId=${service.category.id}`} className={crumb}>
                      {service.category.name}
                    </Link>
                  </li>
                </>
              )}
            </ol>
          </nav>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="font-code rounded-sm bg-white px-2 py-0.5 text-xs text-slate-950">{code}</span>
            {service.category && <span className="text-sm font-semibold text-indigo-100">{service.category.name}</span>}
            {service.isFeatured && (
              <span className="rounded-sm bg-purple-500 px-2 py-0.5 text-xs font-bold text-slate-950">Featured</span>
            )}
          </div>
          <h1 className="display-cond mt-3 max-w-4xl text-[clamp(2.5rem,7vw,4.5rem)] text-white">{service.title}</h1>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
          {/* Left column */}
          <div className="min-w-0 space-y-6 lg:col-span-2">
            <div className="aspect-video w-full overflow-hidden rounded-sm bg-indigo-700">
              <SafeImage
                src={service.thumbnail}
                alt={service.title}
                className="h-full w-full object-cover"
                fallback={<CodeTile code={code} className="p-5" />}
              />
            </div>

            {service.agency && (
              <Link
                to={`/agencies/${service.agency.slug}`}
                className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 transition-shadow hover:shadow-elevated"
              >
                <AgencyMark name={service.agency.name} logo={service.agency.logo} className="h-12 w-12" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-sm font-bold text-slate-950 group-hover:text-indigo-700">
                      {service.agency.name}
                    </span>
                    {service.agency.isVerified && (
                      <span className="inline-flex flex-shrink-0 items-center gap-1 rounded-sm bg-indigo-100 px-1.5 py-0.5 text-xs font-bold text-indigo-900">
                        <BadgeCheck className="h-3 w-3" aria-hidden="true" />
                        Verified
                      </span>
                    )}
                  </div>
                  {(service.agency.city || service.agency.country) && (
                    <div className="mt-0.5 flex items-center gap-1 text-xs text-slate-600">
                      <MapPin className="h-3 w-3" aria-hidden="true" />
                      <span>{[service.agency.city, service.agency.country].filter(Boolean).join(', ')}</span>
                    </div>
                  )}
                </div>
                {service.agency.totalReviews > 0 && (
                  <div className="flex flex-shrink-0 items-center gap-1 text-sm text-slate-700">
                    <Star className="h-4 w-4 fill-purple-500 text-purple-600" aria-hidden="true" />
                    <span className="font-bold tabular">{service.agency.rating.toFixed(1)}</span>
                    <span className="text-xs text-slate-600">({service.agency.totalReviews})</span>
                  </div>
                )}
              </Link>
            )}

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-700">
              {service.totalReviews > 0 && (
                <div className="flex items-center gap-1.5">
                  <StarRating rating={service.rating} />
                  <span className="font-bold tabular">{service.rating.toFixed(1)}</span>
                  <span className="text-slate-600">({service.totalReviews} {service.totalReviews === 1 ? 'review' : 'reviews'})</span>
                </div>
              )}
              {service.duration && (
                <div className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-slate-600" aria-hidden="true" />
                  <span>{service.duration} {service.durationUnit ?? 'days'}</span>
                </div>
              )}
              <div className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-slate-600" aria-hidden="true" />
                <span>Listed {formatDate(service.createdAt)}</span>
              </div>
            </div>

            {/* Tabs */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div role="tablist" aria-label="Service details" className="flex border-b border-slate-200">
                {TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    id={`tab-${tab.id}`}
                    aria-selected={activeTab === tab.id}
                    aria-controls={`panel-${tab.id}`}
                    tabIndex={activeTab === tab.id ? 0 : -1}
                    onClick={() => setActiveTab(tab.id)}
                    onKeyDown={(e) => {
                      const i = TABS.findIndex((t) => t.id === activeTab)
                      if (e.key === 'ArrowRight') setActiveTab(TABS[(i + 1) % TABS.length].id)
                      if (e.key === 'ArrowLeft') setActiveTab(TABS[(i + TABS.length - 1) % TABS.length].id)
                    }}
                    className={cn(
                      'relative min-h-12 flex-1 px-2 text-sm font-bold transition-colors',
                      activeTab === tab.id ? 'bg-indigo-50 text-indigo-800' : 'text-slate-700 hover:bg-slate-50'
                    )}
                  >
                    {tab.label}
                    {activeTab === tab.id && (
                      <span className="absolute inset-x-0 bottom-0 h-0.5 bg-indigo-700" aria-hidden="true" />
                    )}
                  </button>
                ))}
              </div>

              <div className="p-5 sm:p-6" role="tabpanel" id={`panel-${activeTab}`} aria-labelledby={`tab-${activeTab}`} tabIndex={0}>
                {activeTab === 'overview' && (
                  <div className="space-y-6">
                    <p className="max-w-[70ch] whitespace-pre-line leading-relaxed text-slate-800">{service.description}</p>
                    {service.features && service.features.length > 0 && (
                      <div>
                        <h2 className="mb-3 font-display text-lg font-extrabold text-slate-950">What's included</h2>
                        <ul className="space-y-2.5">
                          {service.features.map((feature, i) => (
                            <li key={i} className="flex items-start gap-2.5">
                              <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-success-700" aria-hidden="true" />
                              <span className="text-sm leading-relaxed text-slate-800">{feature}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'requirements' && (
                  <div>
                    <p className="mb-4 text-sm text-slate-700">Have these documents or items ready before you book.</p>
                    {service.requirements && service.requirements.length > 0 ? (
                      <ul className="space-y-3">
                        {service.requirements.map((req, i) => (
                          <li key={i} className="flex items-start gap-2.5">
                            <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-warning-700" aria-hidden="true" />
                            <span className="text-sm leading-relaxed text-slate-800">{req}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-slate-600">The agency has not listed specific requirements.</p>
                    )}
                  </div>
                )}

                {activeTab === 'reviews' && (
                  service.totalReviews === 0 ? (
                    <p className="py-8 text-center text-sm text-slate-700">
                      No reviews yet. Reviews appear here after students complete a booking.
                    </p>
                  ) : (
                    <ReviewList kind="services" id={service.id} average={service.rating} total={service.totalReviews} />
                  )
                )}
              </div>
            </div>
          </div>

          {/* Booking slip */}
          <div className="lg:col-span-1">
            <div className="tag-wrap is-flat sticky top-24">
              <div className="tag tag-flat space-y-5 border border-slate-200 p-5 sm:p-6">
                <div>
                  <p className="font-code text-xs text-slate-600">{service.currency.toUpperCase()} / {PRICE_TYPE_LABEL[service.priceType].toUpperCase()}</p>
                  <p className="mt-1 font-display text-4xl font-extrabold leading-none text-slate-950 tabular">
                    {formatCurrency(service.price, service.currency)}
                  </p>
                </div>

                <div className="tag-perf" />

                {service.duration && (
                  <div className="flex items-center gap-2 text-sm text-slate-800">
                    <Clock className="h-4 w-4 text-slate-600" aria-hidden="true" />
                    <span>
                      Estimated <strong>{service.duration} {service.durationUnit ?? 'days'}</strong>
                    </span>
                  </div>
                )}

                <div>
                  <label htmlFor="booking-notes" className="mb-1.5 block text-sm font-semibold text-slate-900">
                    Notes for the agency <span className="font-normal text-slate-600">(optional)</span>
                  </label>
                  <textarea
                    id="booking-notes"
                    value={bookingNotes}
                    onChange={(e) => setBookingNotes(e.target.value)}
                    rows={3}
                    placeholder="Target country, intake, deadlines"
                    className="w-full resize-none rounded-lg border border-slate-400 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>

                {bookingError && (
                  <p role="alert" className="rounded-lg bg-danger-50 px-3 py-2 text-sm font-medium text-danger-800">{bookingError}</p>
                )}

                <Button
                  className="w-full"
                  size="lg"
                  onClick={handleBook}
                  disabled={bookingLoading || bookingSuccess}
                  isLoading={bookingLoading}
                >
                  {bookingSuccess ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      Booking sent
                    </>
                  ) : (
                    'Book this service'
                  )}
                </Button>

                {!isAuthenticated && (
                  <p className="text-center text-xs text-slate-700">
                    You will be asked to{' '}
                    <Link to="/login" className="font-semibold text-indigo-700 underline underline-offset-2">
                      sign in
                    </Link>{' '}
                    to complete your booking.
                  </p>
                )}

                {service.agency && (
                  <div className="border-t-2 border-dashed border-slate-200 pt-4">
                    <p className="font-code mb-3 text-xs text-slate-600">PROVIDED BY</p>
                    <Link to={`/agencies/${service.agency.slug}`} className="group flex items-center gap-3">
                      <AgencyMark name={service.agency.name} logo={service.agency.logo} className="h-10 w-10" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1">
                          <span className="truncate text-sm font-bold text-slate-950 group-hover:text-indigo-700">
                            {service.agency.name}
                          </span>
                          {service.agency.isVerified && (
                            <BadgeCheck className="h-4 w-4 flex-shrink-0 text-indigo-700" aria-label="Verified agency" />
                          )}
                        </div>
                        <p className="text-xs text-slate-600">
                          <span className="tabular">{service.agency.totalBookings}</span> bookings
                        </p>
                      </div>
                    </Link>
                  </div>
                )}
                <div className="tag-barcode" aria-hidden="true" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
