import { forwardRef } from 'react'
import { cn } from '@/lib/utils'

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
  helperText?: string
  rows?: number
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, helperText, rows = 4, id, ...props }, ref) => {
    const textareaId = id ?? label?.toLowerCase().replace(/\s+/g, '-')

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={textareaId}
            className="block text-sm font-semibold text-slate-800 mb-1.5"
          >
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          rows={rows}
          className={cn(
            'w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition-[box-shadow,border-color] duration-150 resize-y',
            'focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600',
            'placeholder:text-slate-400 bg-white text-slate-900',
            'disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-slate-50',
            error && 'border-red-600 focus:ring-red-600 focus:border-red-600',
            className
          )}
          {...props}
        />
        {error && (
          <p className="mt-1 text-xs text-red-700 font-medium">{error}</p>
        )}
        {!error && helperText && (
          <p className="mt-1 text-xs text-slate-500">{helperText}</p>
        )}
      </div>
    )
  }
)
Textarea.displayName = 'Textarea'

export { Textarea }
