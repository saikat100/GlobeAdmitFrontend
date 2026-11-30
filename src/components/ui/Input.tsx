import { forwardRef, useId } from 'react'
import { cn } from '@/lib/utils'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  helperText?: string
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, helperText, leftIcon, rightIcon, id, ...props }, ref) => {
    const autoId = useId()
    const inputId = id ?? (label ? `${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${autoId}` : autoId)
    const messageId = `${inputId}-msg`
    const hasMessage = Boolean(error || helperText)

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={inputId} className="mb-1.5 block text-sm font-semibold text-slate-800">
            {label}
          </label>
        )}
        <div className="relative">
          {leftIcon && (
            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
              {leftIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            aria-invalid={error ? true : undefined}
            aria-describedby={hasMessage ? messageId : props['aria-describedby']}
            className={cn(
              'w-full rounded-lg border border-slate-400 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition-[box-shadow,border-color] duration-150',
              'focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600',
              'placeholder:text-slate-500',
              'disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-60',
              leftIcon && 'pl-9',
              rightIcon && 'pr-9',
              error && 'border-danger-600 focus:border-danger-600 focus:ring-danger-600',
              className
            )}
            {...props}
          />
          {rightIcon && (
            <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-slate-500">
              {rightIcon}
            </span>
          )}
        </div>
        {error && (
          <p id={messageId} role="alert" className="mt-1 text-xs font-medium text-danger-700">
            {error}
          </p>
        )}
        {!error && helperText && (
          <p id={messageId} className="mt-1 text-xs text-slate-600">
            {helperText}
          </p>
        )}
      </div>
    )
  }
)
Input.displayName = 'Input'

export { Input }
