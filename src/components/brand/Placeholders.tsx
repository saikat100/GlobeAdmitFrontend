import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

/** Initials from a name (max two letters). */
export function initialsOf(name?: string | null, max = 2): string {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean)
  const out = parts.slice(0, max).map((w) => w[0]).join('').toUpperCase()
  return out || '?'
}

/** Service / category placeholder: the routing code in large condensed type on cobalt. */
export function CodeTile({ code, className }: { code: string; className?: string }) {
  return (
    <div className={cn('flex h-full w-full items-end overflow-hidden bg-indigo-700 p-3', className)} aria-hidden="true">
      <span className="display-cond select-none text-6xl leading-none text-indigo-300 sm:text-7xl">{code}</span>
    </div>
  )
}

/** Agency / person placeholder: initials on a small notched tag. */
export function InitialsTag({ name, className }: { name?: string | null; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'tag tag-flat inline-flex h-full w-full select-none items-center justify-center bg-indigo-700 font-display text-lg font-extrabold uppercase text-white',
        className
      )}
      style={{ ['--cut' as string]: '22%' }}
    >
      {initialsOf(name)}
    </span>
  )
}

interface SafeImageProps {
  src?: string | null
  alt?: string
  className?: string
  fallback: React.ReactNode
  loading?: 'lazy' | 'eager'
}

/** Image that swaps to the supplied fallback when absent or when it fails to load. */
export function SafeImage({ src, alt = '', className, fallback, loading = 'lazy' }: SafeImageProps) {
  const [failed, setFailed] = useState(false)
  useEffect(() => setFailed(false), [src])
  if (!src || failed) return <>{fallback}</>
  return <img src={src} alt={alt} className={className} loading={loading} onError={() => setFailed(true)} />
}
