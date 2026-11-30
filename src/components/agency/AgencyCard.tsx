import type { Agency } from '@/types'
import { Link } from 'react-router-dom'
import { MapPin, Star, BadgeCheck, Briefcase, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'

interface AgencyCardProps {
  agency: Agency
}

export function AgencyCard({ agency }: AgencyCardProps) {
  const initial = agency.name.charAt(0).toUpperCase()
  const location = [agency.city, agency.country].filter(Boolean).join(', ')

  return (
    <Link to={`/agencies/${agency.slug}`} className="block group">
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col">
        {/* Cover strip */}
        <div className="relative h-28 rounded-t-2xl overflow-hidden">
          {agency.coverImage ? (
            <img
              src={agency.coverImage}
              alt={`${agency.name} cover`}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-indigo-500 via-indigo-600 to-purple-700">
              <div className="absolute inset-0 opacity-20"
                style={{
                  backgroundImage: `radial-gradient(circle at 25% 50%, rgba(255,255,255,0.3) 0%, transparent 50%),
                                    radial-gradient(circle at 75% 20%, rgba(255,255,255,0.15) 0%, transparent 40%)`
                }}
              />
            </div>
          )}
        </div>

        {/* Body */}
        <div className="px-4 pb-4 flex flex-col gap-2 flex-1">
          {/* Avatar overlapping cover */}
          <div className="relative -mt-8 mb-1">
            <div
              className={cn(
                'w-14 h-14 rounded-2xl border-[3px] border-white shadow-lg overflow-hidden flex items-center justify-center',
                !agency.logo && 'bg-gradient-to-br from-indigo-500 to-indigo-700'
              )}
            >
              {agency.logo ? (
                <img src={agency.logo} alt={agency.name} className="w-full h-full object-cover" />
              ) : (
                <span className="text-white text-xl font-bold select-none">{initial}</span>
              )}
            </div>
          </div>

          {/* Agency name + verified */}
          <div className="flex items-center gap-1.5 min-w-0">
            <h3 className="font-bold text-slate-900 text-sm truncate group-hover:text-indigo-600 transition-colors">
              {agency.name}
            </h3>
            {agency.isVerified && (
              <BadgeCheck className="w-4 h-4 text-indigo-500 flex-shrink-0" />
            )}
          </div>

          {/* Location */}
          {location && (
            <div className="flex items-center gap-1 text-xs text-slate-500">
              <MapPin className="w-3.5 h-3.5 flex-shrink-0 text-slate-400" />
              <span className="truncate">{location}</span>
            </div>
          )}

          {/* Stats row */}
          <div className="flex items-center gap-3 pt-0.5">
            <div className="flex items-center gap-1 bg-amber-50 border border-amber-100 rounded-full px-2.5 py-1">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              <span className="text-xs font-bold text-amber-700">
                {agency.rating.toFixed(1)}
              </span>
              <span className="text-xs text-amber-500/80">
                ({agency.totalReviews})
              </span>
            </div>

            <div className="flex items-center gap-1 text-xs text-slate-500">
              <Briefcase className="w-3.5 h-3.5 text-slate-400" />
              <span>{agency.totalBookings.toLocaleString()} bookings</span>
            </div>
          </div>

          {/* View Profile button */}
          <div className="mt-auto pt-2">
            <button
              className="w-full inline-flex items-center justify-center gap-2 bg-slate-50 hover:bg-indigo-600 text-slate-700 hover:text-white border border-slate-200 hover:border-indigo-600 text-sm font-semibold py-2.5 rounded-xl transition-all duration-200 group/btn"
              onClick={(e) => e.preventDefault()}
            >
              View Profile
              <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </Link>
  )
}

export default AgencyCard
