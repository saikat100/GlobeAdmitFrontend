import type { Agency } from '@/types'
import { Link } from 'react-router-dom'
import { MapPin, Star, BadgeCheck, Briefcase, ArrowRight } from 'lucide-react'

interface AgencyCardProps {
  agency: Agency
}

export function AgencyCard({ agency }: AgencyCardProps) {
  const initial = agency.name.charAt(0).toUpperCase()
  const location = [agency.city, agency.country].filter(Boolean).join(', ')

  return (
    <Link to={`/agencies/${agency.slug}`} className="block group h-full rounded-xl">
      <div className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card transition-[box-shadow,transform] duration-300 group-hover:-translate-y-1 group-hover:shadow-elevated">
        {/* Cover strip */}
        <div className="relative h-24 overflow-hidden bg-indigo-700">
          {agency.coverImage && (
            <img
              src={agency.coverImage}
              alt={`${agency.name} cover`}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          )}
        </div>

        <div className="flex flex-1 flex-col gap-2 px-4 pb-4">
          <div className="relative -mt-7 mb-1">
            <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-lg border-[3px] border-white bg-slate-950 shadow-card">
              {agency.logo ? (
                <img src={agency.logo} alt={agency.name} className="h-full w-full object-cover" />
              ) : (
                <span className="font-display select-none text-xl font-extrabold text-white">{initial}</span>
              )}
            </div>
          </div>

          <div className="flex min-w-0 items-center gap-1.5">
            <h3 className="truncate text-base font-bold text-slate-950 group-hover:text-indigo-700">
              {agency.name}
            </h3>
            {agency.isVerified && (
              <span className="inline-flex flex-shrink-0 items-center gap-1 rounded-sm bg-indigo-100 px-1.5 py-0.5 text-[11px] font-bold text-indigo-800">
                <BadgeCheck className="h-3 w-3" aria-hidden="true" />
                Verified
              </span>
            )}
          </div>

          {location && (
            <div className="flex items-center gap-1 text-sm text-slate-600">
              <MapPin className="h-3.5 w-3.5 flex-shrink-0" aria-hidden="true" />
              <span className="truncate">{location}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5 text-sm text-slate-700">
            {agency.totalReviews > 0 && (
              <span className="flex items-center gap-1">
                <Star className="h-3.5 w-3.5 fill-purple-500 text-purple-500" aria-hidden="true" />
                <span className="font-bold tabular">{agency.rating.toFixed(1)}</span>
                <span className="text-slate-600">({agency.totalReviews})</span>
              </span>
            )}
            {agency.totalBookings > 0 && (
              <span className="flex items-center gap-1 text-slate-600">
                <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="tabular">{agency.totalBookings.toLocaleString()}</span> bookings
              </span>
            )}
          </div>

          <div className="mt-auto pt-2">
            <span className="inline-flex w-full items-center justify-center gap-2 rounded-lg border-2 border-indigo-600 py-2 text-sm font-semibold text-indigo-700 transition-colors group-hover:bg-indigo-700 group-hover:text-white">
              View Profile
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  )
}

export default AgencyCard
