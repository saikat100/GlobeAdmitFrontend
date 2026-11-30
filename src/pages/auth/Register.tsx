import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useNavigate } from 'react-router-dom'
import { User, Mail, Lock, Phone, Briefcase, CheckCircle2, ArrowLeft, ArrowRight } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { UserRole } from '@/types'
import { Button } from '@/components/ui/Button'
import { AuthField, AuthHeading, AuthAlert } from '@/components/auth/AuthField'

// ─── Schemas ─────────────────────────────────────────────────────────────────

const baseSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.email('Enter a valid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Must contain at least one number'),
    confirmPassword: z.string(),
    phone: z.string().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  })

const agencySchema = baseSchema.and(
  z.object({
    agencyName: z.string().min(2, 'Agency name must be at least 2 characters'),
  })
)

type RegisterFormData = z.infer<typeof baseSchema> & { agencyName?: string }

// ─── Password strength ────────────────────────────────────────────────────────

function getPasswordStrength(password: string): { score: number; label: string; color: string } {
  if (!password) return { score: 0, label: '', color: '' }
  let score = 0
  if (password.length >= 8) score++
  if (password.length >= 12) score++
  if (/[A-Z]/.test(password)) score++
  if (/[0-9]/.test(password)) score++
  if (/[^A-Za-z0-9]/.test(password)) score++

  if (score <= 1) return { score, label: 'Weak', color: 'bg-danger-500' }
  if (score <= 2) return { score, label: 'Fair', color: 'bg-warning-500' }
  if (score <= 3) return { score, label: 'Good', color: 'bg-warning-500' }
  if (score <= 4) return { score, label: 'Strong', color: 'bg-success-500' }
  return { score, label: 'Very strong', color: 'bg-success-500' }
}

// ─── Redirect map ─────────────────────────────────────────────────────────────

const redirectMap: Record<UserRole, string> = {
  ['ADMIN']: '/admin',
  ['AGENCY']: '/agency',
  ['USER']: '/dashboard',
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function Register() {
  const navigate = useNavigate()
  const { register: registerUser, isLoading } = useAuth()

  const [role, setRole] = useState<UserRole | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [agreedToTerms, setAgreedToTerms] = useState(false)

  const schema = role === 'AGENCY' ? agencySchema : baseSchema

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<RegisterFormData>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(schema as any),
  })

  // Watch password for strength indicator
  const watchedPassword = watch('password', '')
  const strength = getPasswordStrength(watchedPassword ?? '')

  const onSubmit = async (data: RegisterFormData) => {
    if (!role) {
      setFormError('Please select an account type first.')
      return
    }
    if (!agreedToTerms) {
      setFormError('You must agree to the Terms of Service and Privacy Policy.')
      return
    }
    setFormError(null)
    try {
      await registerUser(data.name, data.email, data.password, role, data.agencyName)
      navigate(redirectMap[role as UserRole] ?? '/')
    } catch (err: unknown) {
      // axios errors come as plain AppError objects { message, status }
      const message =
        (err as any)?.message ||
        (err instanceof Error ? err.message : null) ||
        'Could not create your account. Please try again.'
      const status = (err as any)?.status
      if (status === 409) {
        setFormError('An account with this email already exists. Please sign in instead.')
      } else {
        setFormError(message)
      }
    }
  }

  // ── Step 1: Role selection ────────────────────────────────────────────────

  if (!role) {
    const options: { role: UserRole; code: string; title: string; text: string }[] = [
      { role: 'USER', code: 'STU', title: 'I am a student or guardian', text: 'Find verified agencies, book services, upload documents and track status.' },
      { role: 'AGENCY', code: 'AGY', title: 'I am an agency', text: 'Add your services, receive bookings and chat with students.' },
    ]
    return (
      <div className="w-full">
        <AuthHeading title="Create your account" description="Choose how you will use GlobeAdmit. Each account has one type." />

        <div className="space-y-3">
          {options.map((o) => (
            <button
              key={o.role}
              type="button"
              onClick={() => setRole(o.role)}
              className="touch-auto group flex min-h-11 w-full items-center gap-4 rounded-xl border-2 border-slate-300 bg-white p-4 text-left transition-colors hover:border-indigo-700 hover:bg-indigo-50"
            >
              <span className="font-code flex h-12 w-14 flex-shrink-0 items-center justify-center rounded-sm bg-indigo-700 text-sm text-white">
                {o.code}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-lg font-extrabold text-slate-950">{o.title}</span>
                <span className="mt-0.5 block text-sm text-slate-700">{o.text}</span>
              </span>
              <ArrowRight className="h-5 w-5 flex-shrink-0 text-slate-700 group-hover:text-indigo-700" aria-hidden="true" />
            </button>
          ))}
        </div>

        <p className="mt-8 text-sm text-slate-700">
          Already have an account?{' '}
          <Link to="/login" className="touch-link font-bold text-indigo-700 underline underline-offset-2 hover:text-indigo-900">
            Sign in
          </Link>
        </p>
      </div>
    )
  }

  // ── Step 2: Registration form ─────────────────────────────────────────────

  const strengthTone =
    strength.score <= 2 ? 'text-danger-700' : strength.score <= 3 ? 'text-warning-800' : 'text-success-700'

  return (
    <div className="w-full">
      <button
        type="button"
        onClick={() => setRole(null)}
        className="touch-auto mb-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-indigo-700 underline underline-offset-2 hover:text-indigo-900"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Change account type
      </button>
      <AuthHeading
        title={role === 'AGENCY' ? 'Create an agency account' : 'Create your account'}
        description={role === 'AGENCY' ? 'Set up your agency. The GlobeAdmit team verifies agencies before they are marked Verified.' : 'Book verified agencies for yourself or on behalf of a student.'}
      />

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <AuthField label="Full name" icon={User} autoComplete="name" placeholder="Your full name" error={errors.name?.message} {...register('name')} />

        {role === 'AGENCY' && (
          <AuthField
            label="Agency name"
            icon={Briefcase}
            placeholder="Your agency or consultancy name"
            error={errors.agencyName?.message}
            {...register('agencyName')}
          />
        )}

        <AuthField
          label="Email address"
          type="email"
          icon={Mail}
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register('email')}
        />

        <AuthField label="Phone" optional type="tel" icon={Phone} autoComplete="tel" placeholder="With country code" {...register('phone')} />

        <div>
          <AuthField
            label="Password"
            icon={Lock}
            passwordToggle
            type="password"
            autoComplete="new-password"
            hint="At least 8 characters, with one uppercase letter and one number."
            error={errors.password?.message}
            {...register('password')}
          />
          {watchedPassword && (
            <div className="mt-2" aria-live="polite">
              <div className="flex gap-1" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className={`h-1.5 flex-1 rounded-sm ${i <= strength.score ? strength.color : 'bg-slate-200'}`} />
                ))}
              </div>
              {strength.label && (
                <p className="mt-1 text-xs text-slate-700">
                  Strength: <span className={`font-bold ${strengthTone}`}>{strength.label}</span>
                </p>
              )}
            </div>
          )}
        </div>

        <AuthField
          label="Confirm password"
          icon={Lock}
          passwordToggle
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        <div className="flex items-start gap-3">
          <input
            id="terms"
            type="checkbox"
            checked={agreedToTerms}
            onChange={(e) => setAgreedToTerms(e.target.checked)}
            className="mt-1 h-5 w-5 flex-shrink-0 cursor-pointer rounded border-slate-400 accent-indigo-700"
          />
          <label htmlFor="terms" className="cursor-pointer text-sm leading-snug text-slate-800">
            I agree to the{' '}
            <Link to="/terms" target="_blank" className="font-bold text-indigo-700 underline underline-offset-2">
              Terms of Service
            </Link>{' '}
            and{' '}
            <Link to="/privacy" target="_blank" className="font-bold text-indigo-700 underline underline-offset-2">
              Privacy Policy
            </Link>
          </label>
        </div>

        {formError && <AuthAlert>{formError}</AuthAlert>}

        <Button type="submit" size="xl" className="w-full" isLoading={isLoading} leftIcon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}>
          Create account
        </Button>
      </form>

      <p className="mt-6 text-sm text-slate-700">
        Already have an account?{' '}
        <Link to="/login" className="touch-link font-bold text-indigo-700 underline underline-offset-2 hover:text-indigo-900">
          Sign in
        </Link>
      </p>
    </div>
  )
}
