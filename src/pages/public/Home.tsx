import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Search,
  CalendarCheck,
  CheckCircle,
  Star,
  Quote,
  ArrowRight,
  Users,
  Building2,
  BookOpen,
  Sparkles,
  TrendingUp,
  ShieldCheck,
} from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { getCategories } from '@/api/category.api'
import { getFeaturedServices } from '@/api/service.api'
import { getAgencies } from '@/api/agency.api'
import { CategoryCard } from '@/components/service/CategoryCard'
import { ServiceCard } from '@/components/service/ServiceCard'
import { AgencyCard } from '@/components/agency/AgencyCard'
import { Button } from '@/components/ui/Button'
import type { ServiceCategory, Service, Agency } from '@/types'

// ─── Skeleton Card ────────────────────────────────────────────────────────────

function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden animate-pulse">
      <div className="aspect-[16/10] w-full bg-slate-100" />
      <div className="p-4 flex flex-col gap-3">
        <div className="h-4 bg-slate-100 rounded-lg w-3/4" />
        <div className="h-3 bg-slate-100 rounded-lg w-1/2" />
        <div className="h-3 bg-slate-100 rounded-lg w-2/5" />
        <div className="flex justify-between items-center pt-2 border-t border-slate-100">
          <div className="h-5 bg-slate-100 rounded-lg w-20" />
          <div className="h-9 bg-slate-100 rounded-xl w-24" />
        </div>
      </div>
    </div>
  )
}

// ─── Category Dropdown Options ─────────────────────────────────────────────────

const CATEGORY_OPTIONS = [
  'Visa Processing',
  'University Application',
  'Legal Support',
  'Document Translation',
  'Immigration Consultation',
  'Health Insurance',
]

// ─── Testimonials ──────────────────────────────────────────────────────────────

const TESTIMONIALS = [
  {
    quote:
      'Excellent experience booking through GlobeAdmit. The visa processing agency handled everything smoothly. Got my student visa in record time!',
    name: 'Sarah Chen',
    role: 'Software Engineer',
    initials: 'SC',
    rating: 5,
    gradient: 'from-indigo-400 to-indigo-600',
  },
  {
    quote:
      'Got my transcripts translated and my student health insurance sorted through GlobeAdmit. Professional, fast and responsive. Highly recommend!',
    name: 'Mohammed Al-Rashid',
    role: 'International Student',
    initials: 'MA',
    rating: 5,
    gradient: 'from-purple-400 to-purple-600',
  },
  {
    quote:
      'Used GlobeAdmit for university application assistance. The team guided me through the entire process. Now studying at my dream school!',
    name: 'Priya Sharma',
    role: 'Graduate Student',
    initials: 'PS',
    rating: 5,
    gradient: 'from-emerald-400 to-emerald-600',
  },
]

// ─── Placeholder Agencies ──────────────────────────────────────────────────────

const PLACEHOLDER_AGENCIES: Agency[] = [
  {
    id: 1,
    userId: 1,
    name: 'Global Visa Solutions',
    slug: 'global-visa-solutions',
    description: 'Expert visa processing for all destinations.',
    city: 'Dhaka',
    country: 'Bangladesh',
    isVerified: true,
    isActive: true,
    rating: 4.9,
    totalReviews: 312,
    totalBookings: 1450,
    createdAt: '2023-01-01T00:00:00Z',
  },
  {
    id: 2,
    userId: 2,
    name: 'LinguaCert Translation',
    slug: 'linguacert-translation',
    description: 'Certified document translation for admissions and visas.',
    city: 'Chittagong',
    country: 'Bangladesh',
    isVerified: true,
    isActive: true,
    rating: 4.8,
    totalReviews: 204,
    totalBookings: 890,
    createdAt: '2023-03-15T00:00:00Z',
  },
  {
    id: 3,
    userId: 3,
    name: 'EduBridge Consultancy',
    slug: 'edubridge-consultancy',
    description: 'University application support worldwide.',
    city: 'Sylhet',
    country: 'Bangladesh',
    isVerified: true,
    isActive: true,
    rating: 4.7,
    totalReviews: 178,
    totalBookings: 620,
    createdAt: '2023-06-20T00:00:00Z',
  },
]

// ─── How It Works Steps ────────────────────────────────────────────────────────

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Search & Browse',
    description:
      'Explore hundreds of verified service listings. Filter by category, price, and rating to find your perfect match.',
    Icon: Search,
    color: 'text-indigo-600',
    bg: 'bg-indigo-50',
    border: 'border-indigo-100',
    stepColor: 'text-indigo-300',
  },
  {
    step: '02',
    title: 'Book Your Service',
    description:
      'Schedule your service in seconds. Choose your preferred date and share any special requirements.',
    Icon: CalendarCheck,
    color: 'text-purple-600',
    bg: 'bg-purple-50',
    border: 'border-purple-100',
    stepColor: 'text-purple-300',
  },
  {
    step: '03',
    title: 'Get Expert Help',
    description:
      'Connect with a trusted agency and receive professional, end-to-end support until your goal is achieved.',
    Icon: CheckCircle,
    color: 'text-emerald-600',
    bg: 'bg-emerald-50',
    border: 'border-emerald-100',
    stepColor: 'text-emerald-300',
  },
]

// ─── Section Label ─────────────────────────────────────────────────────────────

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 bg-indigo-50 text-indigo-600 text-xs font-bold uppercase tracking-widest px-3.5 py-1.5 rounded-full border border-indigo-100">
      <Sparkles className="w-3 h-3" />
      {children}
    </span>
  )
}

// ─── Component ─────────────────────────────────────────────────────────────────

export default function Home() {
  const navigate = useNavigate()
  const [searchCategory, setSearchCategory] = useState('')
  const [searchQuery, setSearchQuery] = useState('')

  const { data: categoriesData, loading: categoriesLoading } = useApi<ServiceCategory[]>(getCategories, { immediate: true })
  const { data: featuredData, loading: featuredLoading } = useApi<Service[]>(getFeaturedServices, { immediate: true })
  const { data: agenciesData, loading: agenciesLoading } = useApi<{ data: Agency[]; meta: any }>(() => getAgencies({ limit: 6 }), { immediate: true })

  const categories: ServiceCategory[] = Array.isArray(categoriesData) ? categoriesData : []
  const featuredServices: Service[] = Array.isArray(featuredData) ? featuredData : []
  const agencies: Agency[] = agenciesData?.data?.length ? agenciesData.data : PLACEHOLDER_AGENCIES

  const handleSearch = (e: { preventDefault(): void }) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (searchCategory) params.set('categoryId', searchCategory)
    if (searchQuery) params.set('search', searchQuery)
    navigate(`/services?${params.toString()}`)
  }

  return (
    <div className="min-h-screen">

      {/* ─── 1. HERO ────────────────────────────────────────────────────── */}
      <section className="relative bg-gradient-to-br from-indigo-700 via-indigo-600 to-purple-700 text-white pt-32 pb-24 overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-48 -right-48 w-[500px] h-[500px] bg-purple-500/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-48 -left-48 w-[500px] h-[500px] bg-indigo-400/20 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-white/[0.03] rounded-full blur-3xl" />
          {/* Dot grid */}
          <div
            className="absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            {/* Trust pill */}
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 mb-7">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-sm font-semibold text-white/90">Trusted by 30,000+ clients worldwide</span>
            </div>

            {/* Heading */}
            <h1 className="text-5xl md:text-[64px] font-extrabold tracking-tight leading-[1.08] mb-6">
              Find the Perfect
              <br />
              Service{' '}
              <span className="relative inline-block">
                <span className="bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
                  for Your Needs
                </span>
                <span className="absolute -bottom-1 left-0 right-0 h-1 bg-gradient-to-r from-yellow-300/40 to-orange-300/40 rounded-full blur-sm" />
              </span>
            </h1>

            <p className="text-lg md:text-xl text-indigo-100/90 mb-10 leading-relaxed max-w-2xl">
              Connect with verified agencies for visa processing, university applications, legal support, document translation, immigration consultation & health insurance — everything for your study abroad journey, in one place.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-4 mb-12">
              <Link
                to="/services"
                className="inline-flex items-center gap-2 bg-white text-indigo-700 font-bold px-7 py-3.5 rounded-xl shadow-xl shadow-indigo-900/20 hover:shadow-2xl hover:-translate-y-0.5 active:scale-[0.97] transition-all duration-200"
              >
                Browse Services
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 border-2 border-white/30 bg-white/10 backdrop-blur-sm text-white font-semibold px-7 py-3.5 rounded-xl hover:bg-white/20 hover:border-white/50 active:scale-[0.97] transition-all duration-200"
              >
                List Your Agency
              </Link>
            </div>

            {/* Stats Pills */}
            <div className="flex flex-wrap gap-3">
              {[
                { icon: Building2, label: '500+', sub: 'Agencies' },
                { icon: BookOpen, label: '10K+', sub: 'Bookings' },
                { icon: Users, label: '50K+', sub: 'Clients' },
              ].map(({ icon: Icon, label, sub }) => (
                <div
                  key={sub}
                  className="flex items-center gap-3 bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl px-4 py-2.5"
                >
                  <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center">
                    <Icon className="w-4 h-4 text-yellow-300" />
                  </div>
                  <div className="leading-none">
                    <p className="text-base font-black text-white">{label}</p>
                    <p className="text-xs text-indigo-200 mt-0.5">{sub}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Search Card */}
          <div className="mt-14 max-w-2xl">
            <form
              onSubmit={handleSearch}
              className="bg-white rounded-2xl shadow-2xl shadow-indigo-900/20 p-2 flex flex-col sm:flex-row gap-2"
            >
              <select
                value={searchCategory}
                onChange={(e) => setSearchCategory(e.target.value)}
                className="flex-shrink-0 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 sm:w-52 cursor-pointer"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>

              <div className="flex flex-1 items-center gap-2 min-w-0">
                <Search className="w-4 h-4 text-slate-400 flex-shrink-0 ml-3" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search visa, university, insurance..."
                  className="flex-1 py-3 pr-2 text-sm text-slate-800 placeholder-slate-400 focus:outline-none bg-transparent min-w-0"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 bg-indigo-600 text-white font-bold px-6 py-3 rounded-xl hover:bg-indigo-700 active:scale-[0.97] transition-all flex-shrink-0 shadow-md shadow-indigo-200"
              >
                Search
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* ─── 2. CATEGORIES ─────────────────────────────────────────────── */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <SectionLabel>Our Services</SectionLabel>
            <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 mt-4 mb-3 tracking-tight">
              Browse by Category
            </h2>
            <p className="text-slate-500 text-lg max-w-xl mx-auto">
              Everything you need, all in one place. Pick a category to get started.
            </p>
          </div>

          {categoriesLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="rounded-2xl bg-slate-50 p-5 animate-pulse ring-1 ring-slate-100">
                  <div className="w-14 h-14 rounded-2xl bg-slate-200 mb-4" />
                  <div className="h-4 bg-slate-200 rounded-lg w-2/3 mb-2" />
                  <div className="h-3 bg-slate-200 rounded-lg w-1/3" />
                </div>
              ))}
            </div>
          ) : categories.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {categories.map((cat) => (
                <CategoryCard key={cat.id} category={cat} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {CATEGORY_OPTIONS.map((name) => (
                <CategoryCard
                  key={name}
                  category={{ name, slug: name.toLowerCase().replace(/ /g, '-') }}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ─── 3. FEATURED SERVICES ──────────────────────────────────────── */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-14">
            <div>
              <SectionLabel>Top Picks</SectionLabel>
              <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 mt-4 mb-2 tracking-tight">
                Featured Services
              </h2>
              <p className="text-slate-500 text-lg">Top-rated services from verified agencies</p>
            </div>
            <Link
              to="/services"
              className="hidden sm:inline-flex items-center gap-1.5 text-indigo-600 font-bold hover:text-indigo-700 transition-colors group bg-indigo-50 hover:bg-indigo-100 px-4 py-2 rounded-xl border border-indigo-100"
            >
              View All
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredLoading
              ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
              : featuredServices.length > 0
              ? featuredServices.slice(0, 6).map((service) => (
                  <ServiceCard key={service.id} service={service} />
                ))
              : Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>

          <div className="text-center mt-10 sm:hidden">
            <Link to="/services">
              <Button variant="outline" rightIcon={<ArrowRight className="w-4 h-4" />}>
                View All Services
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ─── 4. HOW IT WORKS ───────────────────────────────────────────── */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <SectionLabel>Simple Process</SectionLabel>
            <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 mt-4 mb-3 tracking-tight">
              How It Works
            </h2>
            <p className="text-slate-500 text-lg max-w-xl mx-auto">
              Three simple steps to get the expert help you need
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Connector line on desktop */}
            <div className="hidden md:block absolute top-12 left-[calc(16.66%+2rem)] right-[calc(16.66%+2rem)] h-px border-t-2 border-dashed border-slate-200 z-0" />

            {HOW_IT_WORKS.map(({ step, title, description, Icon, color, bg, border, stepColor }) => (
              <div
                key={step}
                className={`relative z-10 rounded-2xl border ${border} ${bg} p-7 flex flex-col items-center text-center hover:shadow-lg hover:-translate-y-1 transition-all duration-300`}
              >
                {/* Step number watermark */}
                <span className={`absolute top-5 right-6 text-6xl font-black leading-none select-none ${stepColor}`}>
                  {step}
                </span>

                {/* Icon */}
                <div className="w-16 h-16 rounded-2xl bg-white border border-slate-100 shadow-sm flex items-center justify-center mb-5 relative z-10">
                  <Icon className={`w-8 h-8 ${color}`} />
                </div>

                <h3 className="text-lg font-bold text-slate-900 mb-2">{title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 5. WHY GLOBEADMIT (TRUST) ────────────────────────────────────── */}
      <section className="py-16 bg-gradient-to-br from-indigo-600 to-purple-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                Icon: ShieldCheck,
                title: 'Verified Agencies',
                desc: 'Every agency is manually reviewed and verified before listing on our platform.',
              },
              {
                Icon: TrendingUp,
                title: 'Best Price Guarantee',
                desc: 'Transparent pricing with no hidden fees. Compare and choose with confidence.',
              },
              {
                Icon: Users,
                title: '24/7 Client Support',
                desc: 'Our support team is always available to help you every step of the way.',
              },
            ].map(({ Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-6 h-6 text-yellow-300" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-base mb-1">{title}</h3>
                  <p className="text-indigo-100/80 text-sm leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 6. FEATURED AGENCIES ──────────────────────────────────────── */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-14">
            <div>
              <SectionLabel>Our Partners</SectionLabel>
              <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 mt-4 mb-2 tracking-tight">
                Top Rated Agencies
              </h2>
              <p className="text-slate-500 text-lg">Verified, professional agencies you can trust</p>
            </div>
            <Link
              to="/agencies"
              className="hidden sm:inline-flex items-center gap-1.5 text-indigo-600 font-bold hover:text-indigo-700 transition-colors group bg-indigo-50 hover:bg-indigo-100 px-4 py-2 rounded-xl border border-indigo-100"
            >
              View All
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          {agenciesLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="bg-white rounded-2xl border border-slate-200 overflow-hidden animate-pulse">
                  <div className="h-28 bg-slate-100" />
                  <div className="px-4 pb-4 pt-10">
                    <div className="h-4 bg-slate-100 rounded-lg w-1/2 mb-2" />
                    <div className="h-3 bg-slate-100 rounded-lg w-1/3 mb-4" />
                    <div className="h-10 bg-slate-100 rounded-xl" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {agencies.slice(0, 6).map((agency) => (
                <AgencyCard key={agency.id} agency={agency} />
              ))}
            </div>
          )}

          <div className="text-center mt-10 sm:hidden">
            <Link to="/agencies">
              <Button variant="outline" rightIcon={<ArrowRight className="w-4 h-4" />}>
                View All Agencies
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ─── 7. TESTIMONIALS ───────────────────────────────────────────── */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <SectionLabel>Client Stories</SectionLabel>
            <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 mt-4 mb-3 tracking-tight">
              What Our Clients Say
            </h2>
            <p className="text-slate-500 text-lg">Real stories from real customers</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.name}
                className="relative bg-white rounded-2xl border border-slate-200/80 p-7 flex flex-col gap-4 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
              >
                {/* Quote icon */}
                <Quote className="w-9 h-9 text-indigo-100 flex-shrink-0" />

                {/* Quote text */}
                <p className="text-slate-600 text-sm leading-relaxed flex-1">
                  &ldquo;{t.quote}&rdquo;
                </p>

                {/* Stars */}
                <div className="flex gap-0.5">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>

                {/* Author */}
                <div className="flex items-center gap-3 pt-2 border-t border-slate-100">
                  <div
                    className={`w-11 h-11 rounded-full bg-gradient-to-br ${t.gradient} flex items-center justify-center text-white text-sm font-bold flex-shrink-0 shadow-md`}
                  >
                    {t.initials}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">{t.name}</p>
                    <p className="text-xs text-slate-500">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 8. CTA BANNER ─────────────────────────────────────────────── */}
      <section className="relative py-24 overflow-hidden">
        {/* Rich gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-700 via-indigo-600 to-purple-700" />
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-32 -right-32 w-80 h-80 bg-purple-500/30 rounded-full blur-3xl" />
          <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-indigo-400/30 rounded-full blur-3xl" />
          <div
            className="absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          />
        </div>

        <div className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 mb-6">
            <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
            <span className="text-sm font-semibold text-white/90">Get started today — it's free</span>
          </div>

          <h2 className="text-4xl md:text-6xl font-extrabold mb-5 tracking-tight leading-tight">
            Ready to Get
            <br />
            <span className="bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
              Started?
            </span>
          </h2>

          <p className="text-indigo-100/90 text-lg mb-10 max-w-lg mx-auto leading-relaxed">
            Join thousands of satisfied clients who found the right service on GlobeAdmit.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/services"
              className="inline-flex items-center gap-2 bg-white text-indigo-700 font-bold px-8 py-4 rounded-xl shadow-xl shadow-indigo-900/20 hover:shadow-2xl hover:-translate-y-0.5 transition-all duration-200 text-base"
            >
              Browse Services
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 border-2 border-white/30 text-white font-semibold px-8 py-4 rounded-xl hover:bg-white/10 hover:border-white/50 transition-all duration-200 text-base"
            >
              List Your Agency
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
