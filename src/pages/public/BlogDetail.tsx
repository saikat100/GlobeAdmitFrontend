import { SafeImage } from '@/components/brand/Placeholders'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { getBlogBySlug } from '@/api/blog.api'
import { EmptyState } from '@/components/ui/EmptyState'
import { Skeleton } from '@/components/ui/Skeleton'
import { formatDate } from '@/lib/utils'

function BlogDetailSkeleton() {
  return (
    <div role="status" aria-label="Loading article" className="mx-auto max-w-[70ch] space-y-4 px-4 py-10">
      <Skeleton className="h-10 w-3/4" />
      <Skeleton className="h-4 w-40" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-5/6" />
    </div>
  )
}

export default function BlogDetail() {
  const { slug } = useParams<{ slug: string }>()

  const { data, loading, error } = useApi<any>(() => getBlogBySlug(slug!), { immediate: true, deps: [slug] })

  const blog = data?.data ?? data
  const date = blog?.publishedAt ?? blog?.createdAt

  return (
    <div className="min-h-screen bg-white">
      <div className="on-ground bg-indigo-700 pb-8 pt-28 text-white sm:pt-32">
        <div className="mx-auto max-w-[70ch] px-4 sm:px-6">
          <Link to="/blog" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-indigo-100 hover:text-white">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            All articles
          </Link>
          {!loading && !error && blog && (
            <>
              <h1 className="display-cond mt-2 text-[clamp(2.5rem,7vw,4.25rem)] text-white">{blog.title}</h1>
              <p className="font-code mt-4 text-xs text-indigo-100">
                {date && <time dateTime={date}>{formatDate(date)}</time>}
                {' / '}
                {blog.author?.name ?? 'GlobeAdmit team'}
              </p>
            </>
          )}
        </div>
      </div>

      {loading && <BlogDetailSkeleton />}

      {error && (
        <div className="mx-auto max-w-xl px-4 py-16">
          <EmptyState title="This article could not be loaded" description={error} />
        </div>
      )}

      {!loading && !error && blog && (
        <article className="mx-auto max-w-[70ch] px-4 py-10 sm:px-6">
          <SafeImage src={blog.thumbnail} className="mb-8 aspect-video w-full rounded-sm object-cover" fallback={null} />
          <div className="whitespace-pre-wrap text-lg leading-[1.75] text-slate-900">{blog.content}</div>
        </article>
      )}

      {!loading && !error && !blog && (
        <div className="mx-auto max-w-xl px-4 py-16">
          <EmptyState title="Article not found" description="It may have been removed or the link is incorrect." />
        </div>
      )}
    </div>
  )
}
