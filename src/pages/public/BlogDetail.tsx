import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Calendar, User } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { getBlogBySlug } from '@/api/blog.api'

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function BlogDetailSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="w-full aspect-video bg-slate-200 rounded-2xl" />
      <div className="max-w-3xl mx-auto space-y-4 px-4">
        <div className="h-8 bg-slate-200 rounded w-3/4" />
        <div className="flex gap-4">
          <div className="h-4 bg-slate-200 rounded w-32" />
          <div className="h-4 bg-slate-200 rounded w-24" />
        </div>
        <div className="space-y-2">
          <div className="h-4 bg-slate-200 rounded w-full" />
          <div className="h-4 bg-slate-200 rounded w-full" />
          <div className="h-4 bg-slate-200 rounded w-5/6" />
        </div>
      </div>
    </div>
  )
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function BlogDetail() {
  const { slug } = useParams<{ slug: string }>()

  const { data, loading, error } = useApi<any>(
    () => getBlogBySlug(slug!),
    { immediate: true, deps: [slug] }
  )

  const blog = data?.data ?? data

  return (
    <div className="min-h-screen bg-white">
      {/* Back link */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Blog
        </Link>
      </div>

      {loading && (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <BlogDetailSkeleton />
        </div>
      )}

      {error && (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <p className="text-slate-500">{error}</p>
        </div>
      )}

      {!loading && !error && blog && (
        <>
          {/* Hero thumbnail */}
          {blog.thumbnail && (
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
              <img
                src={blog.thumbnail}
                alt={blog.title}
                className="w-full aspect-video object-cover rounded-2xl shadow-sm"
              />
            </div>
          )}

          {/* Article */}
          <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
            {/* Title */}
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 leading-tight">
              {blog.title}
            </h1>

            {/* Meta */}
            <div className="flex flex-wrap items-center gap-5 text-sm text-slate-500">
              {/* Author */}
              <div className="flex items-center gap-2">
                {blog.author?.avatar ? (
                  <img
                    src={blog.author.avatar}
                    alt={blog.author.name}
                    className="w-7 h-7 rounded-full object-cover ring-2 ring-slate-100"
                  />
                ) : (
                  <span className="w-7 h-7 rounded-full bg-slate-200 flex items-center justify-center">
                    <User className="w-4 h-4 text-slate-400" />
                  </span>
                )}
                <span className="font-medium text-slate-700">
                  {blog.author?.name ?? 'GlobeAdmit Team'}
                </span>
              </div>

              {/* Date */}
              {blog.publishedAt || blog.createdAt ? (
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4" />
                  <span>
                    {new Date(blog.publishedAt ?? blog.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </span>
                </div>
              ) : null}
            </div>

            <hr className="border-slate-100" />

            {/* Content */}
            <div
              className="text-slate-700 leading-relaxed text-base whitespace-pre-wrap"
            >
              {blog.content}
            </div>
          </article>
        </>
      )}

      {!loading && !error && !blog && (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <p className="text-slate-500">Blog post not found.</p>
          <Link to="/blog" className="mt-4 inline-block text-sm text-blue-600 hover:underline">
            Back to Blog
          </Link>
        </div>
      )}
    </div>
  )
}
