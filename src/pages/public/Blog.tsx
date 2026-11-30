import { SafeImage } from '@/components/brand/Placeholders'
import { Link } from 'react-router-dom'
import { BookOpen, ArrowRight } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { getBlogs } from '@/api/blog.api'
import { EmptyState } from '@/components/ui/EmptyState'
import { Skeleton } from '@/components/ui/Skeleton'
import { formatDate } from '@/lib/utils'

function SkeletonCard() {
  return (
    <div aria-hidden="true" className="overflow-hidden rounded-sm border border-slate-200 bg-white">
      <Skeleton className="aspect-[16/10] w-full rounded-none" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </div>
    </div>
  )
}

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
    <article className="tag-wrap is-flat h-full">
      <Link
        to={`/blog/${post.slug}`}
        className="tag tag-flat group flex h-full flex-col border border-slate-200 transition-transform duration-300 hover:-translate-y-1"
      >
        {/* No image: the area collapses; the card starts at its text */}
        <SafeImage src={post.thumbnail} className="aspect-[16/10] w-full object-cover" fallback={null} />
        <div className="flex flex-1 flex-col gap-2.5 p-5">
          <p className="font-code text-xs text-slate-700">
            {date && <time dateTime={date}>{formatDate(date)}</time>}
            {' / '}
            {post.author?.name ?? 'GlobeAdmit team'}
          </p>
          <h2 className="line-clamp-2 font-display text-xl font-extrabold leading-snug text-slate-950 group-hover:text-indigo-700">
            {post.title}
          </h2>
          {post.excerpt && <p className="line-clamp-3 flex-1 text-sm leading-relaxed text-slate-700">{post.excerpt}</p>}
          <span className="mt-auto inline-flex items-center gap-1.5 pt-2 text-sm font-bold text-indigo-700">
            Read article <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>
      </Link>
    </article>
  )
}

export default function Blog() {
  const { data, loading, error } = useApi<any>(() => getBlogs(), { immediate: true })

  const posts: BlogPost[] = Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : []

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="on-ground bg-indigo-700 pb-10 pt-28 text-white sm:pt-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="display-cond text-[clamp(3rem,9vw,5.5rem)] text-white">Blog</h1>
          <p className="mt-3 max-w-xl text-base text-indigo-100">Articles, guides and updates from the GlobeAdmit team.</p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {error && (
          <p role="alert" className="py-12 text-center text-danger-700">{error}</p>
        )}

        {loading ? (
          <div role="status" aria-label="Loading articles" className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : !error && posts.length === 0 ? (
          <EmptyState icon={BookOpen} title="No articles yet" description="Check back soon for guides and updates from the GlobeAdmit team." />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => <BlogCard key={post.id} post={post} />)}
          </div>
        )}
      </div>
    </div>
  )
}
