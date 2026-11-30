import { Link } from 'react-router-dom'
import { Calendar, User, BookOpen, ArrowRight } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { getBlogs } from '@/api/blog.api'

// ─── Skeleton Card ────────────────────────────────────────────────────────────

function SkeletonCard() {
  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden animate-pulse">
      <div className="aspect-video w-full bg-slate-200" />
      <div className="p-5 space-y-3">
        <div className="h-5 bg-slate-200 rounded w-3/4" />
        <div className="h-4 bg-slate-200 rounded w-full" />
        <div className="h-4 bg-slate-200 rounded w-5/6" />
        <div className="flex justify-between items-center pt-2">
          <div className="h-4 bg-slate-200 rounded w-28" />
          <div className="h-4 bg-slate-200 rounded w-20" />
        </div>
      </div>
    </div>
  )
}

// ─── Empty State ──────────────────────────────────────────────────────────────

function EmptyState() {
  return (
    <div className="col-span-full flex flex-col items-center justify-center py-24 text-center">
      <div className="w-20 h-20 rounded-2xl bg-slate-100 flex items-center justify-center mb-5">
        <BookOpen className="w-9 h-9 text-slate-300" />
      </div>
      <h3 className="text-lg font-semibold text-slate-800 mb-2">No blog posts yet</h3>
      <p className="text-sm text-slate-500 max-w-xs">
        Check back soon for articles, guides, and updates from the GlobeAdmit team.
      </p>
    </div>
  )
}

// ─── Blog Card ────────────────────────────────────────────────────────────────

interface BlogPost {
  id: number
  slug: string
  title: string
  excerpt?: string
  thumbnail?: string
  author?: { name: string; avatar?: string }
  publishedAt?: string
  createdAt: string
}

function BlogCard({ post }: { post: BlogPost }) {
  const date = post.publishedAt ?? post.createdAt

  return (
    <article className="bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-md transition-shadow group flex flex-col">
      {/* Thumbnail */}
      {post.thumbnail ? (
        <img
          src={post.thumbnail}
          alt={post.title}
          className="w-full aspect-video object-cover group-hover:scale-[1.02] transition-transform duration-300"
        />
      ) : (
        <div className="w-full aspect-video bg-slate-100 flex items-center justify-center">
          <BookOpen className="w-10 h-10 text-slate-300" />
        </div>
      )}

      {/* Body */}
      <div className="p-5 flex flex-col flex-1 gap-3">
        <h2 className="text-base font-semibold text-slate-900 leading-snug line-clamp-2 group-hover:text-indigo-700 transition-colors">
          {post.title}
        </h2>

        {post.excerpt && (
          <p className="text-sm text-slate-500 line-clamp-3 flex-1">{post.excerpt}</p>
        )}

        {/* Meta */}
        <div className="flex items-center justify-between text-xs text-slate-400 mt-auto pt-2 border-t border-slate-100">
          <div className="flex items-center gap-1.5">
            {post.author?.avatar ? (
              <img
                src={post.author.avatar}
                alt={post.author.name}
                className="w-5 h-5 rounded-full object-cover"
              />
            ) : (
              <User className="w-3.5 h-3.5" />
            )}
            <span>{post.author?.name ?? 'GlobeAdmit Team'}</span>
          </div>

          {date && (
            <div className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              <span>
                {new Date(date).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </span>
            </div>
          )}
        </div>

        {/* Read More */}
        <Link
          to={`/blog/${post.slug}`}
          className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
        >
          Read More <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </article>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Blog() {
  const { data, loading, error } = useApi<any>(
    () => getBlogs(),
    { immediate: true }
  )

  const posts: BlogPost[] = Array.isArray(data)
    ? data
    : Array.isArray(data?.data)
      ? data.data
      : []

  return (
    <div className="min-h-screen bg-slate-50 pt-20">
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
          <h1 className="display-cond text-5xl sm:text-6xl text-slate-950 mb-3">Blog</h1>
          <p className="text-slate-500 max-w-xl mx-auto text-base">
            Articles, guides, and updates from the GlobeAdmit team.
          </p>
        </div>
      </div>

      {/* Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {error && (
          <p className="text-center text-slate-500 py-12">{error}</p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
            : posts.length === 0
              ? <EmptyState />
              : posts.map((post) => <BlogCard key={post.id} post={post} />)
          }
        </div>
      </div>
    </div>
  )
}
