import { forwardRef, useId, useState } from 'react'
import { AlertCircle, Eye, EyeOff } from 'lucide-react'
import { cn } from '@/lib/utils'

interface AuthFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'id'> {
  label: string
  icon?: React.ElementType
  error?: string
  hint?: string
  /** Renders a show/hide control; the input switches between password and text. */
  passwordToggle?: boolean
  /** Small element aligned with the label (e.g. a "Forgot password?" link). */
  labelAside?: React.ReactNode
  optional?: boolean
}

/** Labelled input for the auth screens: icon, error announced via role=alert, aria-invalid/describedby wired. */
export const AuthField = forwardRef<HTMLInputElement, AuthFieldProps>(
  ({ label, icon: Icon, error, hint, passwordToggle, labelAside, optional, className, type = 'text', ...props }, ref) => {
    const id = useId()
    const [shown, setShown] = useState(false)
    const describedBy = error ? `${id}-err` : hint ? `${id}-hint` : undefined

    return (
      <div>
        <div className="mb-1.5 flex items-center justify-between gap-3">
          <label htmlFor={id} className="block text-sm font-semibold text-slate-900">
            {label}
            {optional && <span className="ml-1 font-normal text-slate-600">(optional)</span>}
          </label>
          {labelAside}
        </div>
        <div className="relative">
          {Icon && (
            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-600">
              <Icon className="h-4 w-4" aria-hidden="true" />
            </span>
          )}
          <input
            ref={ref}
            id={id}
            type={passwordToggle && shown ? 'text' : type}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className={cn(
              'block w-full rounded-lg border bg-white py-3 text-base text-slate-900 outline-none transition placeholder:text-slate-500 focus:ring-2 sm:text-sm',
              Icon ? 'pl-10' : 'pl-3',
              passwordToggle ? 'pr-12' : 'pr-3',
              error
                ? 'border-danger-600 focus:border-danger-600 focus:ring-danger-600'
                : 'border-slate-400 hover:border-slate-500 focus:border-indigo-600 focus:ring-indigo-600',
              className
            )}
            {...props}
          />
          {passwordToggle && (
            <button
              type="button"
              onClick={() => setShown((v) => !v)}
              className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-slate-700 hover:text-slate-950"
              aria-label={shown ? 'Hide password' : 'Show password'}
              aria-pressed={shown}
            >
              {shown ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
            </button>
          )}
        </div>
        {error ? (
          <p id={`${id}-err`} role="alert" className="mt-1.5 text-xs font-medium text-danger-700">
            {error}
          </p>
        ) : hint ? (
          <p id={`${id}-hint`} className="mt-1.5 text-xs text-slate-600">
            {hint}
          </p>
        ) : null}
      </div>
    )
  }
)
AuthField.displayName = 'AuthField'

export function AuthHeading({ title, description }: { title: string; description?: string }) {
  return (
    <div className="mb-8">
      <h1 className="font-display text-3xl font-extrabold text-slate-950">{title}</h1>
      {description && <p className="mt-2 text-sm text-slate-700">{description}</p>}
    </div>
  )
}

export function AuthAlert({ children }: { children: React.ReactNode }) {
  return (
    <div role="alert" className="flex items-start gap-2 rounded-lg border border-danger-200 bg-danger-50 px-4 py-3">
      <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-danger-700" aria-hidden="true" />
      <p className="text-sm font-medium text-danger-800">{children}</p>
    </div>
  )
}

/** Result screen (sent / done / invalid) shown in place of a form. */
export function AuthResult({
  title,
  children,
  tone = 'info',
  icon: Icon,
}: {
  title: string
  children: React.ReactNode
  tone?: 'info' | 'danger'
  icon: React.ElementType
}) {
  return (
    <div role="status" aria-live="polite">
      <div
        className={cn(
          'mb-5 flex h-12 w-12 items-center justify-center rounded-md text-white',
          tone === 'danger' ? 'bg-danger-600' : 'bg-indigo-700'
        )}
      >
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>
      <h1 className="font-display text-3xl font-extrabold text-slate-950">{title}</h1>
      <div className="mt-2 max-w-sm text-sm leading-relaxed text-slate-700">{children}</div>
    </div>
  )
}

export const primaryLinkBtn =
  'mt-8 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-purple-500 px-6 text-sm font-bold text-slate-950 transition-colors hover:bg-purple-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700'
