import { useState, useCallback } from 'react'
import { Star, MessageSquare, Reply } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { PageHeader } from '@/components/admin/PageHeader'
import { Avatar } from '@/components/ui/Avatar'
import { EmptyState } from '@/components/ui/EmptyState'
import { RowSkeleton } from './parts'
import { Button } from '@/components/ui/Button'
import { Textarea } from '@/components/ui/Textarea'
import { getBookings } from '@/api/booking.api'
import type { Booking, Review } from '@/types'
import { BookingStatus } from '@/types'
import { formatDate, cn } from '@/lib/utils'
import apiClient from '@/api/client'

// ─── Star Rating ──────────────────────────────────────────────────────────────

function StarRating({ rating, max = 5, size = 'sm' }: { rating: number; max?: number; size?: 'sm' | 'md' | 'lg' }) {
  const sizeClass = size === 'lg' ? 'h-6 w-6' : size === 'md' ? 'h-5 w-5' : 'h-4 w-4'
  return (
    <div className="flex items-center gap-0.5" role="img" aria-label={`${rating.toFixed(1)} out of ${max} stars`}>
      {Array.from({ length: max }).map((_, i) => (
        <Star
          key={i}
          aria-hidden="true"
          className={cn(
            sizeClass,
            i < Math.round(rating) ? 'fill-purple-500 text-purple-500' : 'fill-slate-200 text-slate-300'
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
      <span className="w-12 flex-shrink-0 text-slate-700 font-semibold tabular">{star} star{star > 1 ? 's' : ''}</span>
      <div className="h-2.5 flex-1 overflow-hidden rounded-sm bg-slate-100" aria-hidden="true">
        <div className="h-full rounded-sm bg-indigo-700" style={{ width: `${pct}%` }} />
      </div>
      <span className="w-8 text-right text-xs text-slate-700 tabular">{count}</span>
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
    <div className="mt-2 space-y-3">
      <Textarea
        label="Your reply"
        placeholder="Write your reply to this review"
        rows={3}
        value={text}
        onChange={(e) => setText(e.target.value)}
        id={`reply-${reviewId}`}
        aria-describedby={error ? `reply-error-${reviewId}` : undefined}
        aria-invalid={error ? true : undefined}
      />
      {error && (
        <p id={`reply-error-${reviewId}`} role="alert" className="text-sm font-medium text-danger-700">
          {error}
        </p>
      )}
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

  return (
    <article className="space-y-3 px-5 py-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Avatar src={review.user?.avatar} name={review.user?.name ?? 'Anonymous'} size="md" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-950">{review.user?.name ?? 'Anonymous'}</p>
            {review.serviceTitle && <p className="text-xs text-slate-600">{review.serviceTitle}</p>}
          </div>
        </div>
        <div className="flex flex-col items-start gap-1 sm:items-end">
          <StarRating rating={review.rating} />
          <span className="text-xs text-slate-600">{formatDate(review.createdAt)}</span>
        </div>
      </div>

      {review.comment && <p className="max-w-prose text-sm leading-relaxed text-slate-800">{review.comment}</p>}

      {review.reply ? (
        <div className="rounded-lg bg-indigo-50 px-4 py-3">
          <p className="flex items-center gap-1.5 font-display text-[11px] font-bold uppercase tracking-wider text-indigo-800">
            <Reply className="h-3.5 w-3.5" aria-hidden="true" />
            Your reply
          </p>
          <p className="mt-1 text-sm leading-relaxed text-slate-900">{review.reply}</p>
          {review.repliedAt && <p className="mt-1 text-xs text-slate-600">{formatDate(review.repliedAt)}</p>}
        </div>
      ) : !showReplyForm ? (
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setShowReplyForm(true)}
          leftIcon={<MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />}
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
    </article>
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
    <div className="space-y-6">
      <PageHeader title="Reviews" description="Read and respond to reviews from your clients" />

      <section
        aria-label="Rating summary"
        className="grid gap-6 rounded-xl border border-slate-200 bg-white p-5 shadow-card sm:grid-cols-[auto_1fr] sm:gap-10"
      >
        <div className="flex flex-col items-start gap-2">
          <p className="font-display text-5xl font-extrabold leading-none text-slate-950 tabular">
            {total > 0 ? avgRating.toFixed(1) : '-'}
          </p>
          <StarRating rating={avgRating} size="md" />
          <p className="text-sm text-slate-700">
            {total} review{total !== 1 ? 's' : ''}
          </p>
        </div>
        <div className="space-y-2.5" role="list" aria-label="Rating distribution">
          {ratingDist.map(({ star, count }) => (
            <div role="listitem" key={star}>
              <RatingBar star={star} count={count} total={total} />
            </div>
          ))}
        </div>
      </section>

      {loading ? (
        <RowSkeleton rows={3} />
      ) : reviews.length === 0 ? (
        <EmptyState
          icon={Star}
          title="No reviews yet"
          description="Reviews appear here after clients complete their bookings."
        />
      ) : (
        <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-card">
          {reviews.map((review) => (
            <ReviewCard key={review.id} review={review} onReplySubmitted={refetch} />
          ))}
        </div>
      )}
    </div>
  )
}
