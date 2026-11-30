import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import { Loader2 } from 'lucide-react'
import { forwardRef } from 'react'

const buttonVariants = cva(
  [
    'inline-flex items-center justify-center gap-2 rounded-lg font-semibold',
    'transition-[background-color,box-shadow,transform,color,border-color] duration-200 select-none',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-indigo-600',
    'disabled:opacity-50 disabled:pointer-events-none',
    'active:translate-y-px',
  ].join(' '),
  {
    variants: {
      variant: {
        // Primary action: signal orange with ink text
        default: [
          'bg-purple-500 text-slate-950',
          'shadow-[0_6px_14px_-4px_rgb(228_83_10/0.55)]',
          'hover:bg-purple-400 hover:shadow-[0_10px_20px_-6px_rgb(228_83_10/0.6)]',
        ].join(' '),

        secondary: [
          'bg-indigo-50 text-indigo-800',
          'border border-indigo-100',
          'hover:bg-indigo-100',
        ].join(' '),

        outline: [
          'bg-white text-indigo-700',
          'border-2 border-indigo-600',
          'hover:bg-indigo-50',
        ].join(' '),

        ghost: [
          'text-indigo-700 bg-transparent',
          'hover:bg-indigo-50',
        ].join(' '),

        'ghost-neutral': [
          'text-slate-600 bg-transparent',
          'hover:bg-slate-100 hover:text-slate-900',
        ].join(' '),

        destructive: [
          'bg-danger-600 text-white',
          'hover:bg-danger-700',
        ].join(' '),

        success: [
          'bg-success-700 text-white',
          'hover:bg-success-800',
        ].join(' '),

        warning: [
          'bg-warning-400 text-slate-950',
          'hover:bg-warning-300',
        ].join(' '),

        link: 'text-indigo-700 underline-offset-4 hover:underline p-0 h-auto',
      },
      size: {
        xs:   'h-7  px-2.5 text-xs  gap-1 pointer-coarse:min-h-11',
        sm:   'h-8  px-3   text-xs pointer-coarse:min-h-11',
        md:   'h-10 px-4   text-sm pointer-coarse:min-h-11',
        lg:   'h-11 px-5   text-sm',
        xl:   'h-12 px-6   text-base',
        icon: 'h-9  w-9    text-sm pointer-coarse:min-h-11 pointer-coarse:min-w-11',
        'icon-sm': 'h-7 w-7 text-xs pointer-coarse:min-h-11 pointer-coarse:min-w-11',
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
