import { cn } from '@/lib/utils'

/** Shared table-header and cell styles for the agency area so every list reads the same. */
export const thCls =
  'bg-slate-50 px-4 py-3 text-left font-display text-[11px] font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap'
export const thRight = cn(thCls, 'text-right')
export const tdCls = 'px-4 py-3 align-middle text-sm text-slate-700'
export const tdRight = cn(tdCls, 'text-right tabular whitespace-nowrap font-semibold text-slate-950')

/** Horizontally scrollable, keyboard-reachable table region. */
export function TableRegion({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-card"
    >
      {children}
    </div>
  )
}

/** Plain section: a display heading over its content, separated by a rule. No card chrome. */
export function Section({
  title,
  action,
  children,
  className,
}: {
  title: string
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  return (
    <section className={cn('rounded-xl border border-slate-200 bg-white p-5 shadow-card', className)}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-display text-base font-bold text-slate-950">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}

/** Label / value pair for definition lists. */
export function Row({ label, children }: { label: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
      <dt className="text-sm text-slate-600">{label}</dt>
      <dd className="min-w-0 text-right text-sm font-semibold text-slate-950">{children}</dd>
    </div>
  )
}

/** Skeleton rows for list loading states. */
export function RowSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex animate-pulse items-center gap-4 px-4 py-4 motion-reduce:animate-none">
          <div className="h-9 w-9 flex-shrink-0 rounded-full bg-slate-200" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-1/3 rounded bg-slate-200" />
            <div className="h-3 w-1/4 rounded bg-slate-100" />
          </div>
          <div className="h-6 w-20 rounded bg-slate-100" />
        </div>
      ))}
    </div>
  )
}

/** Most common currency in a list of money-bearing items, else the fallback. */
export function dominantCurrency(items: { currency?: string | null }[], fallback = 'USD'): string {
  const counts = new Map<string, number>()
  for (const i of items) {
    if (i.currency) counts.set(i.currency, (counts.get(i.currency) ?? 0) + 1)
  }
  let best = fallback
  let n = 0
  counts.forEach((c, k) => {
    if (c > n) { best = k; n = c }
  })
  return best
}
