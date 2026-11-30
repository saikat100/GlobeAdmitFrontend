import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useNavigate } from 'react-router-dom'
import {
  User,
  Building2,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Phone,
  Briefcase,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { UserRole } from '@/types'
import { Button } from '@/components/ui/Button'

// ─── Schemas ─────────────────────────────────────────────────────────────────

const baseSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.email('Invalid email address'),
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

  if (score <= 1) return { score, label: 'Weak', color: 'bg-red-500' }
  if (score <= 2) return { score, label: 'Fair', color: 'bg-orange-400' }
  if (score <= 3) return { score, label: 'Good', color: 'bg-yellow-400' }
  if (score <= 4) return { score, label: 'Strong', color: 'bg-lime-500' }
  return { score, label: 'Very Strong', color: 'bg-green-500' }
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
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [passwordValue, setPasswordValue] = useState('')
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
        'Registration failed. Please try again.'
      const status = (err as any)?.status
      if (status === 409) {
        setFormError('An account with this email already exists. Please login instead.')
      } else {
        setFormError(message)
      }
    }
  }

  // ── Step 1: Role selection ────────────────────────────────────────────────

  if (!role) {
    return (
      <div className="w-full">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold text-slate-900">Create your account</h2>
          <p className="mt-1 text-sm text-slate-500">How would you like to use GlobeAdmit?</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* User card */}
          <button
            type="button"
            onClick={() => setRole('USER')}
            className={`flex flex-col items-center gap-3 rounded-xl border-2 p-6 text-center transition-all hover:shadow-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
              role === 'USER'
                ? 'border-indigo-600 bg-indigo-50'
                : 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/40'
            }`}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100">
              <User className="h-6 w-6 text-indigo-600" />
            </div>
            <div>
              <p className="font-semibold text-slate-900">I Need Services</p>
              <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                Browse and book from top agencies
              </p>
            </div>
          </button>

          {/* Agency card */}
          <button
            type="button"
            onClick={() => setRole('AGENCY')}
            className={`flex flex-col items-center gap-3 rounded-xl border-2 p-6 text-center transition-all hover:shadow-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
              role === 'AGENCY'
                ? 'border-indigo-600 bg-indigo-50'
                : 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/40'
            }`}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100">
              <Building2 className="h-6 w-6 text-indigo-600" />
            </div>
            <div>
              <p className="font-semibold text-slate-900">I'm an Agency</p>
              <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                List your services and grow your business
              </p>
            </div>
          </button>
        </div>

        <p className="mt-8 text-center text-sm text-slate-500">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
          >
            Login
          </Link>
        </p>
      </div>
    )
  }

  // ── Step 2: Registration form ─────────────────────────────────────────────

  return (
    <div className="w-full">
      {/* Heading */}
      <div className="mb-6">
        <button
          type="button"
          onClick={() => setRole(null)}
          className="mb-4 flex items-center gap-1.5 text-xs text-slate-500 hover:text-indigo-600 transition-colors"
        >
          ← Change account type
        </button>
        <h2 className="text-2xl font-bold text-slate-900">
          {role === 'AGENCY' ? 'Create Agency Account' : 'Create Your Account'}
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          {role === 'AGENCY'
            ? 'Set up your agency profile'
            : 'Start booking top services today'}
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {/* Full Name */}
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1">
            Full Name
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <User className="h-4 w-4 text-slate-400" />
            </span>
            <input
              id="name"
              type="text"
              autoComplete="name"
              placeholder="John Doe"
              {...register('name')}
              className={`block w-full rounded-lg border pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${
                errors.name
                  ? 'border-red-400 bg-red-50'
                  : 'border-slate-300 bg-white hover:border-slate-400'
              }`}
            />
          </div>
          {errors.name && <p className="mt-1 text-xs text-red-700">{errors.name.message}</p>}
        </div>

        {/* Agency Name (only for AGENCY role) */}
        {role === 'AGENCY' && (
          <div>
            <label htmlFor="agencyName" className="block text-sm font-medium text-slate-700 mb-1">
              Agency Name
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <Briefcase className="h-4 w-4 text-slate-400" />
              </span>
              <input
                id="agencyName"
                type="text"
                placeholder="Acme Education Consultancy"
                {...register('agencyName')}
                className={`block w-full rounded-lg border pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${
                  errors.agencyName
                    ? 'border-red-400 bg-red-50'
                    : 'border-slate-300 bg-white hover:border-slate-400'
                }`}
              />
            </div>
            {errors.agencyName && (
              <p className="mt-1 text-xs text-red-700">{errors.agencyName.message}</p>
            )}
          </div>
        )}

        {/* Email */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">
            Email address
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <Mail className="h-4 w-4 text-slate-400" />
            </span>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              {...register('email')}
              className={`block w-full rounded-lg border pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${
                errors.email
                  ? 'border-red-400 bg-red-50'
                  : 'border-slate-300 bg-white hover:border-slate-400'
              }`}
            />
          </div>
          {errors.email && <p className="mt-1 text-xs text-red-700">{errors.email.message}</p>}
        </div>

        {/* Phone (optional) */}
        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-slate-700 mb-1">
            Phone{' '}
            <span className="text-slate-400 font-normal">(optional)</span>
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <Phone className="h-4 w-4 text-slate-400" />
            </span>
            <input
              id="phone"
              type="tel"
              autoComplete="tel"
              placeholder="+1 234 567 8900"
              {...register('phone')}
              className="block w-full rounded-lg border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition hover:border-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Password */}
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1">
            Password
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <Lock className="h-4 w-4 text-slate-400" />
            </span>
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Min. 8 chars, 1 uppercase, 1 number"
              {...register('password', {
                onChange: (e) => setPasswordValue(e.target.value),
              })}
              className={`block w-full rounded-lg border pl-10 pr-10 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${
                errors.password
                  ? 'border-red-400 bg-red-50'
                  : 'border-slate-300 bg-white hover:border-slate-400'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 transition-colors"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {/* Strength indicator */}
          {(watchedPassword || passwordValue) && (
            <div className="mt-2">
              <div className="flex gap-1 mb-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className={`h-1 flex-1 rounded-full transition-colors ${
                      i <= strength.score ? strength.color : 'bg-slate-200'
                    }`}
                  />
                ))}
              </div>
              {strength.label && (
                <p className="text-xs text-slate-500">
                  Strength:{' '}
                  <span
                    className={`font-medium ${
                      strength.score <= 2
                        ? 'text-red-700'
                        : strength.score <= 3
                          ? 'text-yellow-500'
                          : 'text-green-600'
                    }`}
                  >
                    {strength.label}
                  </span>
                </p>
              )}
            </div>
          )}

          {errors.password && (
            <p className="mt-1 text-xs text-red-700">{errors.password.message}</p>
          )}
        </div>

        {/* Confirm Password */}
        <div>
          <label
            htmlFor="confirmPassword"
            className="block text-sm font-medium text-slate-700 mb-1"
          >
            Confirm Password
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <Lock className="h-4 w-4 text-slate-400" />
            </span>
            <input
              id="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Re-enter your password"
              {...register('confirmPassword')}
              className={`block w-full rounded-lg border pl-10 pr-10 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${
                errors.confirmPassword
                  ? 'border-red-400 bg-red-50'
                  : 'border-slate-300 bg-white hover:border-slate-400'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((v) => !v)}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 transition-colors"
              aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
            >
              {showConfirmPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="mt-1 text-xs text-red-700">{errors.confirmPassword.message}</p>
          )}
        </div>

        {/* Terms checkbox */}
        <div className="flex items-start gap-2.5">
          <input
            id="terms"
            type="checkbox"
            checked={agreedToTerms}
            onChange={(e) => setAgreedToTerms(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
          />
          <label htmlFor="terms" className="text-sm text-slate-600 cursor-pointer leading-snug">
            I agree to the{' '}
            <a href="#" className="text-indigo-600 hover:underline font-medium">
              Terms of Service
            </a>{' '}
            and{' '}
            <a href="#" className="text-indigo-600 hover:underline font-medium">
              Privacy Policy
            </a>
          </label>
        </div>

        {/* Error alert */}
        {formError && (
          <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3">
            <AlertCircle className="h-4 w-4 text-red-700 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-700">{formError}</p>
          </div>
        )}

        {/* Submit */}
        <Button
          type="submit"
          size="xl"
          className="w-full"
          isLoading={isLoading}
          leftIcon={<CheckCircle2 className="h-4 w-4" />}
        >
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
        >
          Login
        </Link>
      </p>
    </div>
  )
}
