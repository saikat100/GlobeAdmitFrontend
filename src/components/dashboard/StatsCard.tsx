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

// Icon chip carries the hue; the card itself stays white so rows scan evenly.
const chipMap: Record<ColorScheme, string> = {
  indigo: 'bg-indigo-700 text-white',
  emerald: 'bg-emerald-700 text-white',
  amber: 'bg-amber-400 text-slate-950',
  red: 'bg-red-600 text-white',
  cyan: 'bg-sky-700 text-white',
  violet: 'bg-purple-500 text-slate-950',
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
  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus
  const trendColor =
    trend === 'up' ? 'text-emerald-800 bg-emerald-50' : trend === 'down' ? 'text-red-800 bg-red-50' : 'text-slate-600 bg-slate-100'

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card transition-shadow hover:shadow-elevated">
      <div className="flex items-start justify-between gap-3">
        <div className={cn('flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg', chipMap[colorScheme])}>
          <Icon className="h-5 w-5" />
        </div>
        {change !== undefined && (
          <div className={cn('flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold', trendColor)}>
            <TrendIcon className="h-3 w-3" />
            <span className="tabular">{Math.abs(change)}%</span>
          </div>
        )}
      </div>
      <div className="mt-4">
        <p className="text-sm font-medium text-slate-600">{title}</p>
        <p className="font-display mt-0.5 text-3xl font-bold leading-tight text-slate-950 tabular">{value}</p>
        {description && <p className="mt-1 text-xs text-slate-600">{description}</p>}
      </div>
    </div>
  )
}
