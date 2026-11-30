import { SafeImage, InitialsTag } from '@/components/brand/Placeholders'
import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { MapPin, BadgeCheck, Globe, Phone, Mail, ChevronRight, Building2, SearchX } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { getAgencyBySlug } from '@/api/agency.api'
import { getServices } from '@/api/service.api'
import { ServiceCard } from '@/components/service/ServiceCard'
import { ReviewList } from '@/components/common/ReviewList'
import { EmptyState } from '@/components/ui/EmptyState'
import { Skeleton } from '@/components/ui/Skeleton'
import { cn, formatDate } from '@/lib/utils'
import type { Agency, Service } from '@/types'

type Tab = 'services' | 'reviews' | 'about'

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="min-w-[7rem] flex-1 border-r border-dashed border-slate-300 px-4 py-4 last:border-r-0 sm:flex-none sm:px-8">
      <dd className="font-display text-3xl font-extrabold leading-none text-slate-950 tabular">{value}</dd>
      <dt className="mt-1.5 text-xs font-semibold text-slate-700">{label}</dt>
    </div>
  )
}

function AgencyProfileSkeleton() {
  return (
    <div role="status" aria-label="Loading agency" className="min-h-screen bg-slate-50">
      <div className="bg-indigo-700 pb-12 pt-32">
        <div className="mx-auto flex max-w-7xl items-center gap-5 px-4 sm:px-6 lg:px-8">
          <Skeleton className="h-24 w-24 bg-indigo-600" />
          <div className="flex-1 space-y-3">
            <Skeleton className="h-12 w-2/3 bg-indigo-600" />
            <Skeleton className="h-4 w-1/3 bg-indigo-600" />
          </div>
        </div>
      </div>
      <div className="mx-auto grid max-w-7xl gap-5 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 lg:px-8">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-64 w-full" />
        ))}
      </div>
    </div>
  )
}

export default function AgencyProfile() {
  const { slug } = useParams<{ slug: string }>()
  const [activeTab, setActiveTab] = useState<Tab>('services')

  const { data: agencyData, loading, error } = useApi<Agency>(() => getAgencyBySlug(slug!), {
    immediate: true,
    deps: [slug],
  })

  const agency = (agencyData as any)?.data ?? (agencyData as Agency | null)

  const { data: servicesData, loading: servicesLoading } = useApi<{ data: Service[]; meta?: { total: number } }>(
    () => getServices({ limit: 20, agencyId: agency?.id } as any),
    { immediate: !!agency, deps: [agency?.id] }
  )

  const services: Service[] = (servicesData as any)?.data ?? []
  const serviceTotal = servicesData?.meta?.total ?? services.length

  if (loading) return <AgencyProfileSkeleton />

  if (error || !agency) {
    return (
      <div className="min-h-screen bg-slate-50 px-4 pb-16 pt-32">
        <div className="mx-auto max-w-xl">
          <EmptyState icon={SearchX} title="Agency not found" description={error ?? 'This agency may have been removed or the link is incorrect.'} />
          <div className="mt-4 text-center">
            <Link to="/agencies" className="inline-flex min-h-11 items-center font-semibold text-indigo-700 underline underline-offset-4">
              Browse agencies
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const TABS: { id: Tab; label: string }[] = [
    { id: 'services', label: 'Services' },
    { id: 'reviews', label: `Reviews (${agency.totalReviews ?? 0})` },
    { id: 'about', label: 'About' },
  ]
  const location = [agency.city, agency.country].filter(Boolean).join(', ')
  const crumb = 'inline-flex min-h-11 items-center text-indigo-100 hover:text-white hover:underline underline-offset-4 lg:min-h-0'
  const contactRow = 'flex min-h-11 items-center gap-3 text-sm font-medium text-slate-800 hover:text-indigo-700'

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Cobalt header (cover image, when the agency has one, sits behind the ground) */}
      <div className="on-ground relative overflow-hidden bg-indigo-700 pb-10 pt-28 text-white sm:pt-32">
        <SafeImage src={agency.coverImage} className="absolute inset-0 h-full w-full object-cover opacity-25" fallback={null} />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1.5 text-sm">
              <li><Link to="/" className={crumb}>Home</Link></li>
              <li aria-hidden="true"><ChevronRight className="h-4 w-4 text-indigo-300" /></li>
              <li><Link to="/agencies" className={crumb}>Agencies</Link></li>
            </ol>
          </nav>

          <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-end">
            <div className="tag-wrap is-flat h-24 w-24 flex-shrink-0">
              <SafeImage
                src={agency.logo}
                className="tag tag-flat h-full w-full border-4 border-white bg-white object-cover"
                fallback={<InitialsTag name={agency.name} className="border-4 border-white text-3xl" />}
              />
            </div>
            <div className="min-w-0">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                {agency.isVerified && (
                  <span className="inline-flex items-center gap-1 rounded-sm bg-white px-2 py-0.5 text-xs font-bold text-indigo-900">
                    <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Verified agency
                  </span>
                )}
                {!agency.isActive && (
                  <span className="rounded-sm bg-danger-100 px-2 py-0.5 text-xs font-bold text-danger-900">Inactive</span>
                )}
              </div>
              <h1 className="display-cond text-[clamp(2.5rem,7vw,4.5rem)] text-white">{agency.name}</h1>
              {location && (
                <p className="mt-2 flex items-center gap-1.5 text-sm text-indigo-100">
                  <MapPin className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                  {location}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Stats strip */}
      <div className="border-b border-slate-200 bg-white">
        <dl className="mx-auto flex max-w-7xl flex-wrap px-0 sm:px-6 lg:px-8">
          <Stat label="Bookings" value={agency.totalBookings.toLocaleString()} />
          <Stat label="Average rating" value={agency.totalReviews > 0 ? agency.rating.toFixed(1) : 'No ratings'} />
          <Stat label="Reviews" value={agency.totalReviews} />
          <Stat label="Services" value={servicesLoading ? '-' : serviceTotal} />
        </dl>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div role="tablist" aria-label="Agency sections" className="mb-8 flex overflow-x-auto border-b border-slate-300">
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
                'relative min-h-12 flex-shrink-0 whitespace-nowrap px-6 text-sm font-bold transition-colors',
                activeTab === tab.id ? 'text-indigo-800' : 'text-slate-700 hover:text-slate-950'
              )}
            >
              {tab.label}
              {activeTab === tab.id && <span className="absolute inset-x-0 -bottom-px h-0.5 bg-indigo-700" aria-hidden="true" />}
            </button>
          ))}
        </div>

        <div role="tabpanel" id={`panel-${activeTab}`} aria-labelledby={`tab-${activeTab}`}>
          {activeTab === 'services' &&
            (servicesLoading ? (
              <div role="status" aria-label="Loading services" className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-72 w-full" />
                ))}
              </div>
            ) : services.length > 0 ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {services.map((s) => (
                  <ServiceCard key={s.id} service={s} />
                ))}
              </div>
            ) : (
              <EmptyState icon={Building2} title="No services listed yet" description="This agency has not published a service." />
            ))}

          {activeTab === 'reviews' && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
              {agency.totalReviews === 0 ? (
                <p className="py-8 text-center text-sm text-slate-700">No reviews yet.</p>
              ) : (
                <ReviewList kind="agencies" id={agency.id} average={agency.rating} total={agency.totalReviews} />
              )}
            </div>
          )}

          {activeTab === 'about' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-2">
                <h2 className="font-display text-xl font-extrabold text-slate-950">About {agency.name}</h2>
                {agency.description ? (
                  <p className="max-w-[70ch] whitespace-pre-line leading-relaxed text-slate-800">{agency.description}</p>
                ) : (
                  <p className="text-sm text-slate-700">This agency has not added a description.</p>
                )}
                {agency.address && (
                  <p className="flex items-start gap-2.5 border-t border-slate-200 pt-4 text-sm text-slate-800">
                    <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-slate-600" aria-hidden="true" />
                    {agency.address}
                  </p>
                )}
                <p className="border-t border-slate-200 pt-4 text-xs text-slate-600">Member since {formatDate(agency.createdAt)}</p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
                <h2 className="mb-2 font-display text-xl font-extrabold text-slate-950">Contact</h2>
                <div className="flex flex-col">
                  {agency.email && (
                    <a href={`mailto:${agency.email}`} className={contactRow}>
                      <Mail className="h-4 w-4 flex-shrink-0 text-indigo-700" aria-hidden="true" />
                      <span className="truncate">{agency.email}</span>
                    </a>
                  )}
                  {agency.phone && (
                    <a href={`tel:${agency.phone}`} className={contactRow}>
                      <Phone className="h-4 w-4 flex-shrink-0 text-indigo-700" aria-hidden="true" />
                      <span>{agency.phone}</span>
                    </a>
                  )}
                  {agency.website && (
                    <a href={agency.website} target="_blank" rel="noopener noreferrer" className={contactRow}>
                      <Globe className="h-4 w-4 flex-shrink-0 text-indigo-700" aria-hidden="true" />
                      <span className="truncate">{agency.website.replace(/^https?:\/\//, '')}</span>
                    </a>
                  )}
                  {!agency.email && !agency.phone && !agency.website && (
                    <p className="text-sm text-slate-700">No contact details provided.</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
