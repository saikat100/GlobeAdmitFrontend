import { forwardRef, useId } from 'react'
import { cn } from '@/lib/utils'

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
  helperText?: string
  rows?: number
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, helperText, rows = 4, id, ...props }, ref) => {
    const autoId = useId()
    const textareaId = id ?? (label ? `${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${autoId}` : autoId)
    const messageId = `${textareaId}-msg`
    const hasMessage = Boolean(error || helperText)

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={textareaId} className="mb-1.5 block text-sm font-semibold text-slate-800">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          rows={rows}
          aria-invalid={error ? true : undefined}
          aria-describedby={hasMessage ? messageId : props['aria-describedby']}
          className={cn(
            'w-full resize-y rounded-lg border border-slate-400 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition-[box-shadow,border-color] duration-150',
            'focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600',
            'placeholder:text-slate-500',
            'disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-60',
            error && 'border-danger-600 focus:border-danger-600 focus:ring-danger-600',
            className
          )}
          {...props}
        />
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
Textarea.displayName = 'Textarea'

export { Textarea }
