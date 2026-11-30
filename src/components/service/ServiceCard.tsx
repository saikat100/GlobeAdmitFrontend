import type { Service } from '@/types'
import { Link } from 'react-router-dom'
import { Star, BadgeCheck, ArrowRight } from 'lucide-react'
import { cn, formatCurrency } from '@/lib/utils'
import { PriceType } from '@/types'

interface ServiceCardProps {
  service: Service
  className?: string
}

const priceTypeLabel: Record<PriceType, string> = {
  ['FIXED']: 'Fixed price',
  ['STARTING_FROM']: 'Starting from',
  ['PER_PERSON']: 'Per person',
  ['NEGOTIABLE']: 'Negotiable',
  ['HOURLY']: 'Per hour',
  ['CUSTOM']: 'Custom price',
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={cn(
            'w-3.5 h-3.5',
            star <= Math.round(rating)
              ? 'fill-amber-400 text-amber-400'
              : 'fill-slate-100 text-slate-200'
          )}
        />
      ))}
    </div>
  )
}

export function ServiceCard({ service, className }: ServiceCardProps) {
  const agencyInitial = service.agency?.name?.charAt(0).toUpperCase() ?? 'A'

  return (
    <Link
      to={`/services/${service.slug}`}
      className={cn('block group', className)}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col">
        {/* Thumbnail */}
        <div className="relative aspect-[16/10] w-full overflow-hidden">
          {service.thumbnail ? (
            <img
              src={service.thumbnail}
              alt={service.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-indigo-400 via-indigo-500 to-purple-600 flex items-center justify-center">
              <span className="text-white/25 text-6xl font-black select-none tracking-tighter">
                {agencyInitial}
              </span>
            </div>
          )}

          {/* Subtle bottom gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />

          {/* Featured ribbon */}
          {service.isFeatured && (
            <div className="absolute top-3 left-3">
              <span className="inline-flex items-center gap-1 bg-amber-400 text-amber-950 text-xs font-bold px-2.5 py-1 rounded-full shadow">
                ★ Featured
              </span>
            </div>
          )}

          {/* Category badge */}
          {service.category && (
            <div className="absolute top-3 right-3">
              <span className="inline-flex items-center bg-white/90 backdrop-blur-sm text-slate-700 text-xs font-semibold px-2.5 py-1 rounded-full shadow border border-white/60">
                {service.category.name}
              </span>
            </div>
          )}
        </div>

        {/* Body */}
        <div className="p-4 flex flex-col gap-2.5 flex-1">
          {/* Title */}
          <h3 className="font-bold text-slate-900 text-sm leading-snug line-clamp-2 group-hover:text-indigo-600 transition-colors duration-200">
            {service.title}
          </h3>

          {/* Agency row */}
          {service.agency && (
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-400 to-indigo-700 flex items-center justify-center flex-shrink-0 overflow-hidden shadow-sm ring-1 ring-indigo-200">
                {service.agency.logo ? (
                  <img
                    src={service.agency.logo}
                    alt={service.agency.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-white text-xs font-bold">
                    {service.agency.name.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <span className="text-xs text-slate-500 font-medium truncate">
                {service.agency.name}
              </span>
              {service.agency.isVerified && (
                <BadgeCheck className="w-3.5 h-3.5 text-indigo-500 flex-shrink-0" />
              )}
            </div>
          )}

          {/* Rating */}
          <div className="flex items-center gap-1.5">
            <StarRating rating={service.rating} />
            <span className="text-xs font-bold text-slate-700">{service.rating.toFixed(1)}</span>
            <span className="text-slate-400 text-xs">
              · {service.totalReviews} {service.totalReviews === 1 ? 'review' : 'reviews'}
            </span>
          </div>

          {/* Price + Book */}
          <div className="border-t border-slate-100 mt-auto pt-3 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xl font-black text-indigo-600 leading-none">
                {formatCurrency(service.price, service.currency)}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5 leading-none">
                {priceTypeLabel[service.priceType]}
              </div>
            </div>
            <button
              className="inline-flex items-center gap-1.5 bg-indigo-600 text-white text-xs font-bold px-3.5 py-2.5 rounded-xl hover:bg-indigo-700 active:scale-95 transition-all shadow-sm shadow-indigo-200 flex-shrink-0"
              onClick={(e) => {
                e.preventDefault()
                window.location.href = `/services/${service.slug}`
              }}
            >
              Book Now
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </Link>
  )
}

export default ServiceCard
