import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, ArrowRight, ChevronDown } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { getCategories } from '@/api/category.api'
import { getFeaturedServices } from '@/api/service.api'
import { getAgencies } from '@/api/agency.api'
import { CategoryCard } from '@/components/service/CategoryCard'
import { ServiceCard } from '@/components/service/ServiceCard'
import { AgencyCard } from '@/components/agency/AgencyCard'
import type { ServiceCategory, Service, Agency } from '@/types'

const TILTS = [-3, 2, -1.5, 3, -2.5, 1.5, -2, 2.5]

const PROCESS = [
  { code: 'BRW', title: 'Browse', text: 'Filter services by category, price and rating, and open the agency behind each one.' },
  { code: 'BOK', title: 'Book', text: 'Pick a service and send your booking with your preferred date and any requirements.' },
  { code: 'DOC', title: 'Upload documents', text: 'Attach the files the agency asks for (PDF, DOC, DOCX, PNG or JPEG) to your booking.' },
  { code: 'CHT', title: 'Chat with the agency', text: 'Each booking has its own message thread, so questions stay with the right file.' },
  { code: 'TRK', title: 'Track status', text: 'Follow your booking from pending to completed, with the next step always visible.' },
]

function SkeletonCard() {
  return (
    <div className="animate-pulse overflow-hidden rounded-sm border border-slate-200 bg-white">
      <div className="aspect-[16/10] w-full bg-slate-100" />
      <div className="flex flex-col gap-3 p-4">
        <div className="h-4 w-3/4 rounded bg-slate-100" />
        <div className="h-3 w-1/2 rounded bg-slate-100" />
        <div className="h-9 w-full rounded bg-slate-100" />
      </div>
    </div>
  )
}

export default function Home() {
  const navigate = useNavigate()
  const [searchCategory, setSearchCategory] = useState('')
  const [searchQuery, setSearchQuery] = useState('')

  const { data: categoriesData, loading: categoriesLoading } = useApi<ServiceCategory[]>(getCategories, { immediate: true })
  const { data: featuredData, loading: featuredLoading } = useApi<Service[]>(getFeaturedServices, { immediate: true })
  const { data: agenciesData, loading: agenciesLoading } = useApi<{ data: Agency[]; meta: any }>(() => getAgencies({ limit: 6 }), { immediate: true })

  const categories: ServiceCategory[] = Array.isArray(categoriesData) ? categoriesData : []
  const featuredServices: Service[] = Array.isArray(featuredData) ? featuredData : []
  const agencies: Agency[] = agenciesData?.data?.length ? agenciesData.data : []

  const handleSearch = (e: { preventDefault(): void }) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (searchCategory) params.set('categoryId', searchCategory)
    if (searchQuery) params.set('search', searchQuery)
    navigate(`/services?${params.toString()}`)
  }

  return (
    <div className="min-h-screen">
      {/* ─── First viewport: cobalt ground, headline, tag rail ─────────────── */}
      <section className="on-ground relative overflow-hidden bg-indigo-700 pb-16 pt-28 text-white sm:pt-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="display-cond max-w-5xl text-[clamp(3.25rem,10vw,6rem)] text-white">
            Every step of studying abroad. One place.
          </h1>
          <p className="mt-4 max-w-xl text-base text-indigo-100 sm:text-lg">
            Book verified agencies for visas, applications, legal support, translation, immigration advice and insurance. Upload documents, chat and track status per booking.
          </p>

          {/* Boarding-pass search */}
          <form
            onSubmit={handleSearch}
            role="search"
            className="tag-wrap is-flat mt-8 max-w-4xl"
          >
            <div className="tag tag-flat flex flex-col rounded-sm sm:flex-row sm:items-stretch">
              <label className="relative flex flex-col justify-center border-b-2 border-dashed border-slate-300 px-4 py-3 sm:w-60 sm:border-b-0 sm:border-r-2">
                <span className="font-code text-[11px] text-slate-600">CATEGORY</span>
                <select
                  value={searchCategory}
                  onChange={(e) => setSearchCategory(e.target.value)}
                  className="w-full cursor-pointer appearance-none bg-transparent pr-6 text-base font-semibold text-slate-950 focus:outline-none"
                >
                  <option value="">All categories</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute bottom-4 right-4 h-4 w-4 text-slate-700" aria-hidden="true" />
              </label>
              <label className="flex min-w-0 flex-1 flex-col justify-center px-4 py-3">
                <span className="font-code text-[11px] text-slate-600">SERVICE</span>
                <span className="flex items-center gap-2">
                  <Search className="h-4 w-4 flex-shrink-0 text-slate-700" aria-hidden="true" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Student visa, transcripts, insurance"
                    className="min-w-0 flex-1 bg-transparent text-base text-slate-950 placeholder:text-slate-500 focus:outline-none"
                  />
                </span>
              </label>
              <button
                type="submit"
                className="m-2 inline-flex items-center justify-center gap-2 rounded-md bg-purple-500 px-7 py-3 text-base font-bold text-slate-950 transition-colors hover:bg-purple-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 sm:m-2.5"
              >
                Find a service
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        </div>

        {/* Tag rail */}
        <div className="relative mx-auto mt-16 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="pointer-events-none absolute left-0 right-0 top-0 h-0.5 bg-indigo-300/70" aria-hidden="true" />
          <ul className="-mx-4 flex snap-x gap-5 overflow-x-auto px-4 pb-6 pt-12 sm:mx-0 sm:px-0 lg:grid lg:grid-cols-6 lg:overflow-visible">
            {categoriesLoading
              ? Array.from({ length: 6 }).map((_, i) => (
                  <li key={i} className="w-40 flex-shrink-0 lg:w-auto">
                    <div className="h-64 animate-pulse rounded-sm bg-indigo-600" />
                  </li>
                ))
              : categories.slice(0, 6).map((cat, i) => (
                  <li key={cat.id} className="w-40 flex-shrink-0 snap-start lg:w-auto">
                    <CategoryCard category={cat} hanging tilt={TILTS[i % TILTS.length]} index={i} className="h-full" />
                  </li>
                ))}
          </ul>
        </div>
      </section>

      {/* ─── Featured services ───────────────────────────────────────────── */}
      <section className="bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex items-end justify-between gap-4">
            <h2 className="display-cond text-5xl text-slate-950 sm:text-6xl">Featured services</h2>
            <Link to="/services" className="inline-flex items-center gap-1.5 font-bold text-indigo-700 underline-offset-4 hover:underline">
              All services <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {featuredLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : featuredServices.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-12">
              {featuredServices.slice(0, 6).map((service, i) => (
                <div key={service.id} className={i === 0 ? 'lg:col-span-6 lg:row-span-1' : i < 3 ? 'lg:col-span-3' : 'lg:col-span-4'}>
                  <ServiceCard service={service} />
                </div>
              ))}
            </div>
          ) : (
            <p className="max-w-md text-slate-700">
              No featured services yet. <Link to="/services" className="font-semibold text-indigo-700 underline">Browse every service</Link>.
            </p>
          )}
        </div>
      </section>

      {/* ─── How it works: the real process ──────────────────────────────── */}
      <section className="on-ground bg-indigo-900 py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="display-cond max-w-3xl text-5xl text-white sm:text-6xl">
            From browsing to a finished booking
          </h2>
          <ol className="mt-12 grid gap-px overflow-hidden rounded-sm bg-indigo-700 sm:grid-cols-2 lg:grid-cols-5">
            {PROCESS.map((p) => (
              <li key={p.code} className="bg-indigo-900 p-6">
                <span className="display-cond block text-7xl text-purple-500" aria-hidden="true">{p.code}</span>
                <h3 className="mt-3 text-lg font-bold text-white">{p.title}</h3>
                <p className="mt-2 text-sm text-indigo-100">{p.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ─── Agencies (live data only) ───────────────────────────────────── */}
      {(agenciesLoading || agencies.length > 0) && (
        <section className="bg-white py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 flex items-end justify-between gap-4">
              <h2 className="display-cond text-5xl text-slate-950 sm:text-6xl">Agencies on GlobeAdmit</h2>
              <Link to="/agencies" className="inline-flex items-center gap-1.5 font-bold text-indigo-700 underline-offset-4 hover:underline">
                All agencies <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            {agenciesLoading ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-56 animate-pulse rounded-xl bg-slate-100" />
                ))}
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {agencies.slice(0, 6).map((agency) => (
                  <AgencyCard key={agency.id} agency={agency} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ─── Closing action ──────────────────────────────────────────────── */}
      <section className="on-ground bg-indigo-700 py-16 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
          <h2 className="display-cond text-5xl text-white sm:text-6xl">Ready when your documents are</h2>
          <div className="flex flex-wrap gap-3">
            <Link to="/services" className="inline-flex items-center gap-2 rounded-lg bg-purple-500 px-6 py-3 font-bold text-slate-950 transition-colors hover:bg-purple-400">
              Browse services <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link to="/register" className="inline-flex items-center rounded-lg border-2 border-white px-6 py-3 font-semibold text-white transition-colors hover:bg-indigo-600">
              Create an account
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
