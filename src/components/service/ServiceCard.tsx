import type { Service } from '@/types'
import { Link } from 'react-router-dom'
import { Star, BadgeCheck, ArrowRight } from 'lucide-react'
import { cn, formatCurrency, categoryCode } from '@/lib/utils'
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

export function ServiceCard({ service, className }: ServiceCardProps) {
  const code = categoryCode(service.category)
  const hasReviews = service.totalReviews > 0

  return (
    <Link
      to={`/services/${service.slug}`}
      className={cn('tag-wrap is-flat block group h-full rounded-sm', className)}
    >
      <div className="tag tag-flat flex h-full flex-col border border-slate-200 transition-transform duration-300 group-hover:-translate-y-1">
        {/* Thumbnail */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-indigo-700">
          {service.thumbnail ? (
            <img
              src={service.thumbnail}
              alt={service.title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-end bg-indigo-700 p-3" aria-hidden="true">
              <span className="display-cond text-7xl text-indigo-300 select-none">{code}</span>
            </div>
          )}

          <span className="font-code absolute left-3 top-3 rounded-sm bg-white px-2 py-0.5 text-xs text-slate-950">
            {code}
          </span>
          {service.isFeatured && (
            <span className="absolute right-3 top-3 rounded-sm bg-purple-500 px-2 py-0.5 text-xs font-bold text-slate-950">
              Featured
            </span>
          )}
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col gap-2.5 p-4">
          {service.category && (
            <p className="text-xs font-semibold text-slate-600">{service.category.name}</p>
          )}
          <h3 className="line-clamp-2 text-base font-bold leading-snug text-slate-950 group-hover:text-indigo-700">
            {service.title}
          </h3>

          {service.agency && (
            <div className="flex min-w-0 items-center gap-1.5 text-sm text-slate-600">
              <span className="truncate">{service.agency.name}</span>
              {service.agency.isVerified && (
                <BadgeCheck className="h-4 w-4 flex-shrink-0 text-indigo-600" aria-label="Verified agency" />
              )}
            </div>
          )}

          {hasReviews && (
            <div className="flex items-center gap-1.5 text-sm text-slate-700">
              <Star className="h-3.5 w-3.5 fill-purple-500 text-purple-500" aria-hidden="true" />
              <span className="font-bold tabular">{service.rating.toFixed(1)}</span>
              <span className="text-slate-600">
                ({service.totalReviews} {service.totalReviews === 1 ? 'review' : 'reviews'})
              </span>
            </div>
          )}

          <div className="tag-perf mt-auto" />
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="font-display text-xl font-extrabold leading-none text-slate-950 tabular">
                {formatCurrency(service.price, service.currency)}
              </div>
              <div className="mt-1 text-xs leading-none text-slate-600">
                {priceTypeLabel[service.priceType]}
              </div>
            </div>
            <span className="inline-flex flex-shrink-0 items-center gap-1.5 rounded-lg bg-purple-500 px-3.5 py-2 text-xs font-bold text-slate-950 transition-colors group-hover:bg-purple-400">
              Book Now
              <ArrowRight className="h-3 w-3" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  )
}

export default ServiceCard
