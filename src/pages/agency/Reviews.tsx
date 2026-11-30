import { useState, useCallback } from 'react'
import { Star, MessageSquare, Reply } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { PageHeader } from '@/components/admin/PageHeader'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Textarea } from '@/components/ui/Textarea'
import { getBookings } from '@/api/booking.api'
import type { Booking, Review } from '@/types'
import { BookingStatus } from '@/types'
import { formatDate, cn } from '@/lib/utils'
import apiClient from '@/api/client'

// ─── Star Rating ──────────────────────────────────────────────────────────────

function StarRating({ rating, max = 5, size = 'sm' }: { rating: number; max?: number; size?: 'sm' | 'md' | 'lg' }) {
  const sizeClass = size === 'lg' ? 'w-6 h-6' : size === 'md' ? 'w-5 h-5' : 'w-4 h-4'
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: max }).map((_, i) => (
        <Star
          key={i}
          className={cn(
            sizeClass,
            i < Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'fill-slate-200 text-slate-200'
          )}
        />
      ))}
    </div>
  )
}

// ─── Rating Bar ───────────────────────────────────────────────────────────────

function RatingBar({ star, count, total }: { star: number; count: number; total: number }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="w-4 text-right text-slate-600 font-medium">{star}</span>
      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 flex-shrink-0" />
      <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
        <div
          className="h-full bg-amber-400 rounded-full transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="w-8 text-slate-500 text-xs">{count}</span>
    </div>
  )
}

// ─── Reply Form ───────────────────────────────────────────────────────────────

function ReplyForm({
  reviewId,
  onReplied,
}: {
  reviewId: number
  onReplied: () => void
}) {
  const [text, setText] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async () => {
    if (!text.trim()) return
    setSubmitting(true)
    setError(null)
    try {
      await apiClient.patch(`/reviews/${reviewId}/reply`, { reply: text.trim() })
      onReplied()
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Failed to submit reply.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mt-4 space-y-3 pl-4 border-l-2 border-indigo-100">
      <Textarea
        placeholder="Write your reply to this review…"
        rows={3}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      {error && <p className="text-xs text-red-500">{error}</p>}
      <div className="flex justify-end gap-2">
        <Button
          size="sm"
          onClick={handleSubmit}
          isLoading={submitting}
          disabled={!text.trim() || submitting}
          leftIcon={<Reply className="w-3.5 h-3.5" />}
        >
          Reply
        </Button>
      </div>
    </div>
  )
}

// ─── Review Card ──────────────────────────────────────────────────────────────

function ReviewCard({
  review,
  onReplySubmitted,
}: {
  review: Review & { serviceTitle?: string }
  onReplySubmitted: () => void
}) {
  const [showReplyForm, setShowReplyForm] = useState(false)

  const initials = ((review.user?.name ?? 'U')[0]).toUpperCase()

  return (
    <Card>
      <CardBody className="space-y-4">
        {/* Header row */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-start gap-3">
            {review.user?.avatar ? (
              <img
                src={review.user.avatar}
                alt={review.user.name}
                className="w-10 h-10 rounded-full object-cover border border-slate-200 flex-shrink-0"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
                <span className="text-sm font-bold text-indigo-600">{initials}</span>
              </div>
            )}
            <div>
              <p className="text-sm font-semibold text-slate-900">{review.user?.name ?? 'Anonymous'}</p>
              {review.serviceTitle && (
                <p className="text-xs text-slate-400 mt-0.5">{review.serviceTitle}</p>
              )}
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            <StarRating rating={review.rating} />
            <span className="text-xs text-slate-400">{formatDate(review.createdAt)}</span>
          </div>
        </div>

        {/* Comment */}
        {review.comment && (
          <p className="text-sm text-slate-700 leading-relaxed">{review.comment}</p>
        )}

        {/* Agency Reply */}
        {review.reply ? (
          <div className="bg-indigo-50 border border-indigo-100 rounded-lg px-4 py-3 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-700 uppercase tracking-wide">
              <Reply className="w-3.5 h-3.5" />
              Agency Reply
            </div>
            <p className="text-sm text-indigo-900 leading-relaxed">{review.reply}</p>
            {review.repliedAt && (
              <p className="text-xs text-indigo-400">{formatDate(review.repliedAt)}</p>
            )}
          </div>
        ) : (
          <>
            {!showReplyForm ? (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowReplyForm(true)}
                leftIcon={<MessageSquare className="w-3.5 h-3.5" />}
              >
                Reply to review
              </Button>
            ) : (
              <ReplyForm
                reviewId={review.id}
                onReplied={() => {
                  setShowReplyForm(false)
                  onReplySubmitted()
                }}
              />
            )}
          </>
        )}
      </CardBody>
    </Card>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

interface ReviewWithService extends Review {
  serviceTitle?: string
}

export default function AgencyReviews() {
  // We derive reviews from completed bookings' review data
  // In a full API this would be a /reviews endpoint
  const { data: bookingsResp, loading, execute: refetch } = useApi<{ data: Booking[]; meta: { total: number } }>(
    () => getBookings({ page: 1, limit: 200, status: 'COMPLETED' }),
    { immediate: true }
  )

  const bookings: Booking[] = bookingsResp?.data ?? []

  // Extract all reviews from bookings (assumes API populates reviews on booking)
  const reviews: ReviewWithService[] = bookings
    .flatMap((b) => {
      const r = (b as any).review as Review | undefined
      if (!r) return []
      return [{ ...r, serviceTitle: b.service?.title }]
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  // Stats
  const total = reviews.length
  const avgRating = total > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / total : 0

  const ratingDist = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => Math.round(r.rating) === star).length,
  }))

  return (
    <div className="space-y-8">
      <PageHeader
        title="Client Reviews"
        description="Read and respond to reviews from your clients"
      />

      {/* Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Average rating */}
        <Card>
          <CardBody className="flex flex-col items-center justify-center py-8 gap-2">
            <span className="text-5xl font-bold text-slate-900">{total > 0 ? avgRating.toFixed(1) : '—'}</span>
            <StarRating rating={avgRating} size="md" />
            <p className="text-sm text-slate-500 mt-1">{total} review{total !== 1 ? 's' : ''}</p>
          </CardBody>
        </Card>

        {/* Distribution */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <h3 className="text-sm font-semibold text-slate-700">Rating Distribution</h3>
          </CardHeader>
          <CardBody className="space-y-2.5">
            {ratingDist.map(({ star, count }) => (
              <RatingBar key={star} star={star} count={count} total={total} />
            ))}
          </CardBody>
        </Card>
      </div>

      {/* Review list */}
      <div className="space-y-4">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-slate-200 p-5 animate-pulse space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-200" />
                <div className="space-y-1.5 flex-1">
                  <div className="h-3.5 bg-slate-200 rounded w-1/4" />
                  <div className="h-3 bg-slate-100 rounded w-1/5" />
                </div>
              </div>
              <div className="h-3 bg-slate-100 rounded w-3/4" />
              <div className="h-3 bg-slate-100 rounded w-1/2" />
            </div>
          ))
        ) : reviews.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 py-16 text-center">
            <Star className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-600 font-medium">No reviews yet</p>
            <p className="text-slate-400 text-sm mt-1">Reviews from clients will appear here once they complete their bookings.</p>
          </div>
        ) : (
          reviews.map((review) => (
            <ReviewCard
              key={review.id}
              review={review}
              onReplySubmitted={refetch}
            />
          ))
        )}
      </div>
    </div>
  )
}
