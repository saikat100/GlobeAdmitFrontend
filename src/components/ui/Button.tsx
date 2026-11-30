import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import { Loader2 } from 'lucide-react'
import { forwardRef } from 'react'

const buttonVariants = cva(
  [
    'inline-flex items-center justify-center gap-2 rounded-xl font-semibold',
    'transition-all duration-200 select-none',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-indigo-500',
    'disabled:opacity-50 disabled:pointer-events-none',
    'active:scale-[0.97]',
  ].join(' '),
  {
    variants: {
      variant: {
        // ── Primary ─────────────────────────────────────────────────────
        default: [
          'bg-gradient-to-b from-indigo-500 to-indigo-700 text-white',
          'shadow-md shadow-indigo-200',
          'hover:from-indigo-600 hover:to-indigo-800 hover:shadow-lg hover:shadow-indigo-200',
          'border border-indigo-700/30',
        ].join(' '),

        // ── Secondary ───────────────────────────────────────────────────
        secondary: [
          'bg-slate-100 text-slate-700',
          'border border-slate-200',
          'hover:bg-slate-200 hover:text-slate-900',
        ].join(' '),

        // ── Outline ─────────────────────────────────────────────────────
        outline: [
          'bg-white text-indigo-600',
          'border-2 border-indigo-200',
          'hover:bg-indigo-50 hover:border-indigo-400',
          'shadow-sm',
        ].join(' '),

        // ── Ghost ───────────────────────────────────────────────────────
        ghost: [
          'text-indigo-600 bg-transparent',
          'hover:bg-indigo-50',
        ].join(' '),

        // ── Ghost Neutral ───────────────────────────────────────────────
        'ghost-neutral': [
          'text-slate-600 bg-transparent',
          'hover:bg-slate-100 hover:text-slate-900',
        ].join(' '),

        // ── Destructive ─────────────────────────────────────────────────
        destructive: [
          'bg-gradient-to-b from-red-500 to-red-700 text-white',
          'shadow-md shadow-red-200',
          'hover:from-red-600 hover:to-red-800',
          'border border-red-700/30',
        ].join(' '),

        // ── Success ─────────────────────────────────────────────────────
        success: [
          'bg-gradient-to-b from-emerald-500 to-emerald-700 text-white',
          'shadow-md shadow-emerald-200',
          'hover:from-emerald-600 hover:to-emerald-800',
          'border border-emerald-700/30',
        ].join(' '),

        // ── Warning ─────────────────────────────────────────────────────
        warning: [
          'bg-gradient-to-b from-amber-400 to-amber-600 text-white',
          'shadow-md shadow-amber-200',
          'hover:from-amber-500 hover:to-amber-700',
          'border border-amber-600/30',
        ].join(' '),

        // ── Link ────────────────────────────────────────────────────────
        link: 'text-indigo-600 underline-offset-4 hover:underline p-0 h-auto',
      },
      size: {
        xs:   'h-7  px-2.5 text-xs  gap-1',
        sm:   'h-8  px-3   text-xs',
        md:   'h-10 px-4   text-sm',
        lg:   'h-11 px-5   text-sm',
        xl:   'h-12 px-6   text-base',
        icon: 'h-9  w-9    text-sm',
        'icon-sm': 'h-7 w-7 text-xs',
        'icon-lg': 'h-11 w-11 text-base',
      },
    },
    defaultVariants: { variant: 'default', size: 'md' },
  }
)

interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  isLoading?: boolean
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, isLoading, leftIcon, rightIcon, children, disabled, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size, className }))}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading
        ? <Loader2 className="h-4 w-4 animate-spin" />
        : leftIcon}
      {children}
      {!isLoading && rightIcon}
    </button>
  )
)
Button.displayName = 'Button'

export { Button, buttonVariants }
