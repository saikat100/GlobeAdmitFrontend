import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { cn, categoryCode } from '@/lib/utils'

interface CategoryCardProps {
  category: {
    id?: number
    name: string
    slug: string
    icon?: string
    _count?: { services: number }
  }
  onClick?: () => void
  /** Hang on a string at a slight angle (used by the home tag rail). */
  hanging?: boolean
  tilt?: number
  index?: number
  className?: string
}

/** A category as a baggage tag: big three-letter code, name, live service count. */
export function CategoryCard({ category, onClick, hanging = false, tilt = 0, index = 0, className }: CategoryCardProps) {
  const code = categoryCode(category)
  const count = category._count?.services
  const to = category.id ? `/services?categoryId=${category.id}` : '/services'

  return (
    <div
      className={cn('tag-wrap relative', hanging ? 'pt-0' : 'is-flat', className)}
    >
      {hanging && <span className="tag-string" aria-hidden="true" />}
      <Link
        to={to}
        onClick={onClick}
        aria-label={`${category.name}, code ${code}`}
        className={cn(
          'group tag block h-full w-full transition-colors duration-200',
          hanging && 'tag-hang hover:bg-purple-500 focus-visible:bg-purple-500',
          !hanging && 'tag-flat border border-slate-200 hover:bg-purple-500',
        )}
        style={hanging ? ({ '--tilt': `${tilt}deg`, '--i': index } as React.CSSProperties) : undefined}
      >
        <div className={cn('flex h-full flex-col px-4 pb-4', hanging ? 'pt-12' : 'pt-4')}>
          <span
            className="display-cond text-[5.5rem] leading-[0.82] text-slate-950"
            aria-hidden="true"
          >
            {code}
          </span>
          <span className="mt-3 text-[15px] font-bold leading-snug text-slate-950">{category.name}</span>
          <span className="mt-1 text-sm font-semibold text-slate-800">
            {count !== undefined ? `${count} ${count === 1 ? 'service' : 'services'}` : 'Browse'}
          </span>

          <div className="tag-perf mt-4 border-slate-400 group-hover:border-slate-950" />
          <div className="mt-3 flex items-end justify-between gap-2">
            <div className="tag-barcode w-24" aria-hidden="true" />
            <ArrowUpRight className="h-5 w-5 text-slate-950" aria-hidden="true" />
          </div>
        </div>
      </Link>
    </div>
  )
}

export default CategoryCard
