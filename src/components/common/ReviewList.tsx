import { SafeImage } from '@/components/brand/Placeholders'
import { useEffect, useState } from 'react'
import { Star, Reply } from 'lucide-react'
import apiClient from '@/api/client'
import { cn, formatDate } from '@/lib/utils'
import { Skeleton } from '@/components/ui/Skeleton'
import type { Review } from '@/types'

interface ReviewListProps {
  kind: 'services' | 'agencies'
  id: number
  average: number
  total: number
}

function Stars({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={`Rated ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          aria-hidden="true"
          className={cn('h-3.5 w-3.5', s <= Math.round(rating) ? 'fill-purple-500 text-purple-600' : 'fill-slate-100 text-slate-400')}
        />
      ))}
    </span>
  )
}

/** Public reviews for a service or agency, with the agency's reply under each one. */
export function ReviewList({ kind, id, average, total }: ReviewListProps) {
  const [reviews, setReviews] = useState<Review[] | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    setReviews(null)
    setFailed(false)
    apiClient
      .get(`/reviews/${kind}/${id}`, { params: { limit: 20 } })
      .then((res) => {
        if (!cancelled) setReviews(Array.isArray(res.data?.data) ? res.data.data : [])
      })
      .catch(() => {
        if (!cancelled) setFailed(true)
      })
    return () => {
      cancelled = true
    }
  }, [kind, id])

  return (
    <div>
      <div className="mb-5 flex items-center gap-5 rounded-lg bg-slate-50 p-4">
        <div className="font-display text-5xl font-extrabold leading-none text-slate-950 tabular">{average.toFixed(1)}</div>
        <div>
          <Stars rating={average} />
          <p className="mt-1 text-sm text-slate-700">
            Average of <span className="tabular">{total}</span> {total === 1 ? 'review' : 'reviews'}
          </p>
        </div>
      </div>

      {failed && <p role="alert" className="text-sm text-danger-700">Reviews could not be loaded. Please try again later.</p>}
      {!failed && reviews === null && (
        <div role="status" aria-label="Loading reviews" className="space-y-4">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      )}
      {reviews && reviews.length === 0 && <p className="text-sm text-slate-700">No written reviews to show yet.</p>}
      {reviews && reviews.length > 0 && (
        <ul className="divide-y divide-slate-200">
          {reviews.map((review) => {
            const name = review.user?.name ?? 'Anonymous'
            const initials = name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
            return (
              <li key={review.id} className="py-5 first:pt-0">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center overflow-hidden rounded-full bg-indigo-700 text-sm font-bold text-white" aria-hidden="true">
                    <SafeImage src={review.user?.avatar} className="h-full w-full object-cover" fallback={<>{initials}</>} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-bold text-slate-950">{name}</span>
                      <span className="flex-shrink-0 text-xs text-slate-600">{formatDate(review.createdAt)}</span>
                    </div>
                    <Stars rating={review.rating} />
                    {review.comment && <p className="mt-2 max-w-[70ch] text-sm leading-relaxed text-slate-800">{review.comment}</p>}
                    {review.reply && (
                      <div className="mt-3 rounded-lg bg-indigo-50 p-3">
                        <p className="mb-1 flex items-center gap-1.5 text-xs font-bold text-indigo-900">
                          <Reply className="h-3.5 w-3.5" aria-hidden="true" />
                          Reply from the agency
                        </p>
                        <p className="text-sm leading-relaxed text-slate-800">{review.reply}</p>
                      </div>
                    )}
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
