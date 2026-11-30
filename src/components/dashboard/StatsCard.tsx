import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { cn } from '@/lib/utils'

type ColorScheme = 'indigo' | 'success' | 'warning' | 'danger' | 'info' | 'violet'

interface StatsCardProps {
  title: string
  value: string | number
  change?: number
  trend?: 'up' | 'down' | 'neutral'
  icon: React.ElementType
  colorScheme?: ColorScheme
  description?: string
}

// The icon is a small ink-coloured glyph beside the label; the figure is the loudest thing on the card.
const iconMap: Record<ColorScheme, string> = {
  indigo: 'text-indigo-700',
  success: 'text-success-700',
  warning: 'text-warning-700',
  danger: 'text-danger-700',
  info: 'text-info-700',
  violet: 'text-purple-700',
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
    trend === 'up'
      ? 'text-success-800 bg-success-50'
      : trend === 'down'
        ? 'text-danger-800 bg-danger-50'
        : 'text-slate-700 bg-slate-100'
  const trendWord = trend === 'up' ? 'up' : trend === 'down' ? 'down' : 'flat'

  return (
    <div className="tag-wrap is-flat h-full">
    <div className="notch flex h-full flex-col bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <Icon className={cn('h-4 w-4 flex-shrink-0', iconMap[colorScheme])} aria-hidden="true" />
          {title}
        </p>
        {change !== undefined && (
          <span className={cn('flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold', trendColor)}>
            <TrendIcon className="h-3 w-3" aria-hidden="true" />
            <span className="tabular">{Math.abs(change)}%</span>
            <span className="sr-only">{trendWord}</span>
          </span>
        )}
      </div>
      <p className="op-title mt-3 text-4xl text-slate-950 tabular">{value}</p>
      {description && <p className="mt-2 text-xs text-slate-600">{description}</p>}
    </div>
    </div>
  )
}
