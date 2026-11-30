import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { cn } from '@/lib/utils'

type ColorScheme = 'indigo' | 'emerald' | 'amber' | 'red' | 'cyan' | 'violet'

interface StatsCardProps {
  title: string
  value: string | number
  change?: number
  trend?: 'up' | 'down' | 'neutral'
  icon: React.ElementType
  colorScheme?: ColorScheme
  description?: string
}

const colorMap: Record<ColorScheme, {
  card: string
  iconWrap: string
  icon: string
  value: string
  title: string
}> = {
  indigo: {
    card: 'bg-gradient-to-br from-indigo-50 to-white border-indigo-100',
    iconWrap: 'bg-indigo-600 shadow-lg shadow-indigo-200',
    icon: 'text-white',
    value: 'text-indigo-900',
    title: 'text-indigo-600',
  },
  emerald: {
    card: 'bg-gradient-to-br from-emerald-50 to-white border-emerald-100',
    iconWrap: 'bg-emerald-600 shadow-lg shadow-emerald-200',
    icon: 'text-white',
    value: 'text-emerald-900',
    title: 'text-emerald-600',
  },
  amber: {
    card: 'bg-gradient-to-br from-amber-50 to-white border-amber-100',
    iconWrap: 'bg-amber-500 shadow-lg shadow-amber-200',
    icon: 'text-white',
    value: 'text-amber-900',
    title: 'text-amber-600',
  },
  red: {
    card: 'bg-gradient-to-br from-red-50 to-white border-red-100',
    iconWrap: 'bg-red-500 shadow-lg shadow-red-200',
    icon: 'text-white',
    value: 'text-red-900',
    title: 'text-red-600',
  },
  cyan: {
    card: 'bg-gradient-to-br from-cyan-50 to-white border-cyan-100',
    iconWrap: 'bg-cyan-600 shadow-lg shadow-cyan-200',
    icon: 'text-white',
    value: 'text-cyan-900',
    title: 'text-cyan-600',
  },
  violet: {
    card: 'bg-gradient-to-br from-violet-50 to-white border-violet-100',
    iconWrap: 'bg-violet-600 shadow-lg shadow-violet-200',
    icon: 'text-white',
    value: 'text-violet-900',
    title: 'text-violet-600',
  },
}

export function StatsCard({
  title,
  value,
  change,
  trend = 'neutral',
  icon: Icon,
  colorScheme = 'indigo',
  description,
}: StatsCardProps) {
  const colors = colorMap[colorScheme]
  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus
  const trendColor = trend === 'up' ? 'text-emerald-600 bg-emerald-50' : trend === 'down' ? 'text-red-500 bg-red-50' : 'text-slate-400 bg-slate-50'

  return (
    <div className={cn(
      'relative rounded-2xl border p-5 overflow-hidden transition-shadow hover:shadow-md',
      colors.card
    )}>
      {/* Decorative circle */}
      <div className="absolute -top-4 -right-4 w-24 h-24 rounded-full bg-white/40 blur-xl pointer-events-none" />

      <div className="relative flex items-start justify-between gap-3">
        <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0', colors.iconWrap)}>
          <Icon className={cn('w-6 h-6', colors.icon)} />
        </div>

        {change !== undefined && (
          <div className={cn('flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full', trendColor)}>
            <TrendIcon className="w-3 h-3" />
            <span>{Math.abs(change)}%</span>
          </div>
        )}
      </div>

      <div className="relative mt-4">
        <p className={cn('text-xs font-semibold uppercase tracking-wide mb-1', colors.title)}>{title}</p>
        <p className={cn('text-3xl font-bold leading-tight', colors.value)}>{value}</p>
        {description && <p className="text-xs text-slate-500 mt-1">{description}</p>}
      </div>
    </div>
  )
}
