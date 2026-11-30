import { cn } from '@/lib/utils'

/**
 * Interim typographic mark. GlobeAdmit has no designed logo yet; this is a
 * condensed wordmark on a notched tag chip so it reads on cobalt and on white.
 *  - tone="light": white chip, ink + cobalt type (use on cobalt / dark grounds)
 *  - tone="dark":  cobalt chip, white type (use on white / pale grounds)
 */
interface WordmarkProps {
  tone?: 'light' | 'dark'
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const sizes = {
  sm: 'text-[1.05rem] px-2.5 py-1 gap-[1px]',
  md: 'text-[1.3rem] px-3 py-1.5 gap-[1px]',
  lg: 'text-[1.9rem] px-4 py-2 gap-[2px]',
}

export function Wordmark({ tone = 'light', size = 'md', className }: WordmarkProps) {
  const light = tone === 'light'
  return (
    <span
      role="img"
      aria-label="GlobeAdmit"
      className={cn(
        'wordmark inline-flex items-baseline leading-none select-none',
        light ? 'bg-white' : 'bg-indigo-700',
        sizes[size],
        className
      )}
    >
      <span aria-hidden="true" className={cn('wordmark-type', light ? 'text-slate-950' : 'text-white')}>Globe</span>
      <span aria-hidden="true" className={cn('wordmark-type', light ? 'text-indigo-700' : 'text-indigo-200')}>Admit</span>
    </span>
  )
}

export default Wordmark
