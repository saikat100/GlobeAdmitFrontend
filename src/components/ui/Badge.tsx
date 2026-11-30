import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center justify-center gap-1 rounded-sm px-2 py-0.5 text-xs font-semibold leading-5',
  {
    variants: {
      variant: {
        default: 'bg-slate-100 text-slate-800 ring-1 ring-inset ring-slate-200',
        secondary: 'bg-slate-200 text-slate-800',
        success: 'bg-success-100 text-success-900',
        warning: 'bg-warning-100 text-warning-900',
        danger: 'bg-danger-100 text-danger-900',
        info: 'bg-info-100 text-info-900',
        indigo: 'bg-indigo-100 text-indigo-900',
        signal: 'bg-purple-500 text-slate-950',
      },
    },
    defaultVariants: { variant: 'default' },
  }
)

interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, children, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props}>
      {children}
    </span>
  )
}
