import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  MapPin,
  Star,
  BadgeCheck,
  Globe,
  Phone,
  Mail,
  Briefcase,
  Users,
  MessageSquare,
  ChevronRight,
  Building2,
} from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { getAgencyBySlug } from '@/api/agency.api'
import { getServices } from '@/api/service.api'
import { ServiceCard } from '@/components/service/ServiceCard'
import { Badge } from '@/components/ui/Badge'
import { cn, formatDate } from '@/lib/utils'
import type { Agency, Service, Review } from '@/types'

// ─── Tab Type ──────────────────────────────────────────────────────────────────

type Tab = 'services' | 'reviews' | 'about'

// ─── Star Rating ───────────────────────────────────────────────────────────────

function StarRating({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'md' }) {
  const cls = size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5'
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

// ─── Stat Card ────────────────────────────────────────────────────────────────

function StatItem({ label, value, icon: Icon }: { label: string; value: string | number; icon: React.ElementType }) {
  return (
    <div className="flex flex-col items-center gap-1 py-4 px-6">
      <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center mb-1">
        <Icon className="w-5 h-5 text-indigo-600" />
      </div>
      <span className="text-2xl font-bold text-slate-900">{value}</span>
      <span className="text-xs text-slate-500">{label}</span>
    </div>
  )
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function AgencyProfileSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-52 bg-slate-200" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-14 pb-8">
        <div className="flex items-end gap-5 mb-6">
          <div className="w-28 h-28 rounded-2xl bg-slate-300 border-4 border-white" />
          <div className="pb-2 space-y-2 flex-1">
            <div className="h-6 bg-slate-200 rounded w-48" />
            <div className="h-4 bg-slate-200 rounded w-32" />
          </div>
        </div>
        <div className="h-16 bg-slate-200 rounded-2xl mb-6" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="aspect-video bg-slate-200 rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Review Item ──────────────────────────────────────────────────────────────

function ReviewItem({ review }: { review: Review }) {
  const initials = review.user?.name
    ? review.user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U'

  return (
    <div className="border-b border-slate-100 last:border-0 py-5">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-400 to-indigo-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
          {review.user?.avatar ? (
            <img src={review.user.avatar} alt={review.user.name} className="w-full h-full object-cover rounded-full" />
          ) : initials}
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

export default function AgencyProfile() {
  const { slug } = useParams<{ slug: string }>()
  const [activeTab, setActiveTab] = useState<Tab>('services')

  const { data: agencyData, loading, error } = useApi<Agency>(
    () => getAgencyBySlug(slug!),
    { immediate: true, deps: [slug] }
  )

  const agency = (agencyData as any)?.data ?? agencyData as Agency | null

  const { data: servicesData, loading: servicesLoading } = useApi<{ data: Service[] }>(
    () => getServices({ limit: 20 }),
    { immediate: !!agency, deps: [agency?.id] }
  )

  const services: Service[] = (servicesData as any)?.data ?? []

  const TABS: { id: Tab; label: string }[] = [
    { id: 'services', label: `Services` },
    { id: 'reviews', label: `Reviews (${agency?.totalReviews ?? 0})` },
    { id: 'about', label: 'About' },
  ]

  if (loading) return <AgencyProfileSkeleton />

  if (error || !agency) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-500 mb-4">{error ?? 'Agency not found.'}</p>
          <Link to="/agencies">
            <button className="text-indigo-600 hover:underline font-medium text-sm">
              Browse Agencies
            </button>
          </Link>
        </div>
      </div>
    )
  }

  const location = [agency.city, agency.country].filter(Boolean).join(', ')

  return (
    <div className="min-h-screen bg-slate-50 pt-16">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <nav className="flex items-center gap-1.5 text-sm text-slate-500">
            <Link to="/" className="hover:text-indigo-600 transition-colors">Home</Link>
            <ChevronRight className="w-4 h-4" />
            <Link to="/agencies" className="hover:text-indigo-600 transition-colors">Agencies</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-slate-800 font-medium truncate">{agency.name}</span>
          </nav>
        </div>
      </div>

      {/* Cover Image */}
      <div className="relative h-52 md:h-64 overflow-hidden">
        {agency.coverImage ? (
          <img
            src={agency.coverImage}
            alt={`${agency.name} cover`}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-indigo-500 via-purple-500 to-indigo-700" />
        )}
        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
      </div>

      {/* Profile Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4 -mt-14 pb-6">
            {/* Logo overlapping cover */}
            <div className="w-28 h-28 rounded-2xl border-4 border-white shadow-lg overflow-hidden flex items-center justify-center bg-indigo-600 flex-shrink-0">
              {agency.logo ? (
                <img src={agency.logo} alt={agency.name} className="w-full h-full object-cover" />
              ) : (
                <span className="text-white text-4xl font-bold select-none">
                  {agency.name.charAt(0).toUpperCase()}
                </span>
              )}
            </div>

            <div className="flex-1 min-w-0 sm:pb-2">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h1 className="text-2xl md:text-3xl font-bold text-slate-900 truncate">{agency.name}</h1>
                {agency.isVerified && (
                  <div className="flex items-center gap-1 bg-indigo-50 text-indigo-700 rounded-full px-2.5 py-0.5 text-xs font-semibold">
                    <BadgeCheck className="w-3.5 h-3.5" />
                    Verified
                  </div>
                )}
                {!agency.isActive && (
                  <Badge variant="danger">Inactive</Badge>
                )}
              </div>
              {location && (
                <div className="flex items-center gap-1 text-sm text-slate-500">
                  <MapPin className="w-4 h-4 flex-shrink-0" />
                  <span>{location}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap justify-center sm:justify-start divide-x divide-slate-100">
            <StatItem label="Total Bookings" value={agency.totalBookings} icon={Briefcase} />
            <StatItem label="Avg. Rating" value={agency.rating.toFixed(1)} icon={Star} />
            <StatItem label="Reviews" value={agency.totalReviews} icon={MessageSquare} />
            <StatItem label="Services" value={services.length} icon={Building2} />
          </div>
        </div>
      </div>

      {/* Tab Navigation + Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="flex border-b border-slate-200 mb-8 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'py-3.5 px-6 text-sm font-medium whitespace-nowrap transition-colors relative flex-shrink-0',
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

        {/* Services Tab */}
        {activeTab === 'services' && (
          <div>
            {servicesLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="bg-white rounded-xl border border-slate-200 overflow-hidden animate-pulse">
                    <div className="aspect-video bg-slate-200" />
                    <div className="p-4 space-y-3">
                      <div className="h-4 bg-slate-200 rounded w-3/4" />
                      <div className="h-3 bg-slate-200 rounded w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : services.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {services.map((s) => (
                  <ServiceCard key={s.id} service={s} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <Building2 className="w-12 h-12 text-slate-200 mb-4" />
                <p className="text-slate-400 text-sm">No services listed yet.</p>
              </div>
            )}
          </div>
        )}

        {/* Reviews Tab */}
        {activeTab === 'reviews' && (
          <div className="bg-white rounded-2xl border border-slate-200">
            {agency.totalReviews === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <Star className="w-12 h-12 text-slate-200 mb-4" />
                <p className="text-slate-400 text-sm">No reviews yet.</p>
              </div>
            ) : (
              <div className="p-6">
                <div className="flex items-center gap-4 mb-6 p-4 bg-slate-50 rounded-xl">
                  <div className="text-center">
                    <div className="text-4xl font-bold text-slate-900">{agency.rating.toFixed(1)}</div>
                    <StarRating rating={agency.rating} size="md" />
                    <div className="text-xs text-slate-500 mt-1">
                      {agency.totalReviews} {agency.totalReviews === 1 ? 'review' : 'reviews'}
                    </div>
                  </div>
                </div>
                <p className="text-sm text-slate-400 text-center py-4">
                  Reviews will appear here once fetched from the API.
                </p>
              </div>
            )}
          </div>
        )}

        {/* About Tab */}
        {activeTab === 'about' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Description */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h3 className="text-base font-semibold text-slate-900">About {agency.name}</h3>
              {agency.description ? (
                <p className="text-slate-600 leading-relaxed whitespace-pre-line text-sm">
                  {agency.description}
                </p>
              ) : (
                <p className="text-slate-400 text-sm">No description provided.</p>
              )}
              {agency.address && (
                <div className="flex items-start gap-2.5 pt-2 border-t border-slate-100">
                  <MapPin className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-slate-600">{agency.address}</span>
                </div>
              )}
              <div className="text-xs text-slate-400 pt-2 border-t border-slate-100">
                Member since {formatDate(agency.createdAt)}
              </div>
            </div>

            {/* Contact Info */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h3 className="text-base font-semibold text-slate-900">Contact Information</h3>
              <div className="space-y-3">
                {agency.email && (
                  <a
                    href={`mailto:${agency.email}`}
                    className="flex items-center gap-2.5 text-sm text-slate-600 hover:text-indigo-600 transition-colors group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-slate-100 group-hover:bg-indigo-50 flex items-center justify-center flex-shrink-0 transition-colors">
                      <Mail className="w-4 h-4 text-slate-500 group-hover:text-indigo-600" />
                    </div>
                    <span className="truncate">{agency.email}</span>
                  </a>
                )}
                {agency.phone && (
                  <a
                    href={`tel:${agency.phone}`}
                    className="flex items-center gap-2.5 text-sm text-slate-600 hover:text-indigo-600 transition-colors group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-slate-100 group-hover:bg-indigo-50 flex items-center justify-center flex-shrink-0 transition-colors">
                      <Phone className="w-4 h-4 text-slate-500 group-hover:text-indigo-600" />
                    </div>
                    <span>{agency.phone}</span>
                  </a>
                )}
                {agency.website && (
                  <a
                    href={agency.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 text-sm text-slate-600 hover:text-indigo-600 transition-colors group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-slate-100 group-hover:bg-indigo-50 flex items-center justify-center flex-shrink-0 transition-colors">
                      <Globe className="w-4 h-4 text-slate-500 group-hover:text-indigo-600" />
                    </div>
                    <span className="truncate">{agency.website.replace(/^https?:\/\//, '')}</span>
                  </a>
                )}
                {!agency.email && !agency.phone && !agency.website && (
                  <p className="text-slate-400 text-sm">No contact information provided.</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
