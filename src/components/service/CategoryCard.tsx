import { Link } from 'react-router-dom'
import {
  Home,
  Globe,
  Languages,
  GraduationCap,
  Scale,
  Plane,
  Compass,
  ShieldCheck,
  Briefcase,
  ArrowUpRight,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { LucideIcon } from 'lucide-react'

interface CategoryCardProps {
  category: {
    id?: number
    name: string
    slug: string
    icon?: string
    _count?: { services: number }
  }
  onClick?: () => void
}

interface CategoryConfig {
  Icon: LucideIcon
  bg: string
  iconBg: string
  arrowBg: string
  textColor: string
  countColor: string
  ring: string
}

const categoryConfigMap: Record<string, CategoryConfig> = {
  'visa processing': {
    Icon: Globe,
    bg: 'bg-gradient-to-br from-indigo-50 to-indigo-100/70',
    iconBg: 'bg-indigo-500 shadow-indigo-200',
    arrowBg: 'bg-indigo-500',
    textColor: 'text-indigo-900',
    countColor: 'text-indigo-600',
    ring: 'ring-indigo-200/80',
  },
  'apartment rental': {
    Icon: Home,
    bg: 'bg-gradient-to-br from-blue-50 to-blue-100/70',
    iconBg: 'bg-blue-500 shadow-blue-200',
    arrowBg: 'bg-blue-500',
    textColor: 'text-blue-900',
    countColor: 'text-blue-600',
    ring: 'ring-blue-200/80',
  },
  'university application': {
    Icon: GraduationCap,
    bg: 'bg-gradient-to-br from-emerald-50 to-emerald-100/70',
    iconBg: 'bg-emerald-500 shadow-emerald-200',
    arrowBg: 'bg-emerald-500',
    textColor: 'text-emerald-900',
    countColor: 'text-emerald-600',
    ring: 'ring-emerald-200/80',
  },
  'legal support': {
    Icon: Scale,
    bg: 'bg-gradient-to-br from-amber-50 to-amber-100/70',
    iconBg: 'bg-amber-500 shadow-amber-200',
    arrowBg: 'bg-amber-500',
    textColor: 'text-amber-900',
    countColor: 'text-amber-600',
    ring: 'ring-amber-200/80',
  },
  'travel packages': {
    Icon: Plane,
    bg: 'bg-gradient-to-br from-rose-50 to-rose-100/70',
    iconBg: 'bg-rose-500 shadow-rose-200',
    arrowBg: 'bg-rose-500',
    textColor: 'text-rose-900',
    countColor: 'text-rose-600',
    ring: 'ring-rose-200/80',
  },
  'document translation': {
    Icon: Languages,
    bg: 'bg-gradient-to-br from-cyan-50 to-cyan-100/70',
    iconBg: 'bg-cyan-500 shadow-cyan-200',
    arrowBg: 'bg-cyan-500',
    textColor: 'text-cyan-900',
    countColor: 'text-cyan-600',
    ring: 'ring-cyan-200/80',
  },
  'immigration consultation': {
    Icon: Compass,
    bg: 'bg-gradient-to-br from-purple-50 to-purple-100/70',
    iconBg: 'bg-purple-500 shadow-purple-200',
    arrowBg: 'bg-purple-500',
    textColor: 'text-purple-900',
    countColor: 'text-purple-600',
    ring: 'ring-purple-200/80',
  },
  'health insurance': {
    Icon: ShieldCheck,
    bg: 'bg-gradient-to-br from-teal-50 to-teal-100/70',
    iconBg: 'bg-teal-500 shadow-teal-200',
    arrowBg: 'bg-teal-500',
    textColor: 'text-teal-900',
    countColor: 'text-teal-600',
    ring: 'ring-teal-200/80',
  },
}

const defaultConfig: CategoryConfig = {
  Icon: Briefcase,
  bg: 'bg-gradient-to-br from-slate-50 to-slate-100/70',
  iconBg: 'bg-slate-500 shadow-slate-200',
  arrowBg: 'bg-slate-500',
  textColor: 'text-slate-900',
  countColor: 'text-slate-500',
  ring: 'ring-slate-200/80',
}

function getCategoryConfig(name: string): CategoryConfig {
  const key = name.toLowerCase().trim()
  return categoryConfigMap[key] ?? defaultConfig
}

export function CategoryCard({ category, onClick }: CategoryCardProps) {
  const { Icon, bg, iconBg, arrowBg, textColor, countColor, ring } = getCategoryConfig(category.name)
  const serviceCount = category._count?.services ?? 0

  return (
    <Link
      to={category.id ? `/services?categoryId=${category.id}` : '/services'}
      onClick={onClick}
      className="block group"
    >
      <div
        className={cn(
          'relative rounded-2xl border border-white/80 p-5 cursor-pointer',
          'ring-1 ring-inset transition-all duration-300',
          'hover:shadow-xl hover:-translate-y-1.5 hover:border-transparent',
          bg,
          ring,
        )}
      >
        {/* Colored icon */}
        <div
          className={cn(
            'w-14 h-14 rounded-2xl flex items-center justify-center mb-4 shadow-md',
            iconBg,
          )}
        >
          <Icon className="w-7 h-7 text-white" />
        </div>

        {/* Name */}
        <p className={cn('font-bold text-sm leading-snug mb-1', textColor)}>
          {category.name}
        </p>

        {/* Service count */}
        <p className={cn('text-xs font-medium', countColor)}>
          {serviceCount} {serviceCount === 1 ? 'service' : 'services'}
        </p>

        {/* Arrow on hover */}
        <div
          className={cn(
            'absolute top-4 right-4 w-7 h-7 rounded-full flex items-center justify-center',
            'opacity-0 group-hover:opacity-100 translate-x-1 group-hover:translate-x-0',
            'transition-all duration-200',
            arrowBg,
          )}
        >
          <ArrowUpRight className="w-3.5 h-3.5 text-white" />
        </div>
      </div>
    </Link>
  )
}

export default CategoryCard
