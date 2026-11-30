import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { UserRole } from '@/types'
import { Button } from '@/components/ui/Button'
import { AuthField, AuthHeading, AuthAlert } from '@/components/auth/AuthField'

const loginSchema = z.object({
  email: z.email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
})

type LoginFormData = z.infer<typeof loginSchema>

const redirectMap: Record<UserRole, string> = {
  ['ADMIN']: '/admin',
  ['AGENCY']: '/agency',
  ['USER']: '/dashboard',
}

export default function Login() {
  const navigate = useNavigate()
  const { login, isLoading, user } = useAuth()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({ resolver: zodResolver(loginSchema) })

  const onSubmit = async (data: LoginFormData) => {
    setFormError(null)
    try {
      const role = await login(data.email, data.password)
      navigate(redirectMap[role] ?? '/')
    } catch (err: unknown) {
      const message = (err as any)?.message
      const status = (err as any)?.status
      if (status === 401 || status === 404) {
        setFormError('Email or password is incorrect. Check them and try again.')
      } else if (message) {
        setFormError(message)
      } else {
        setFormError('Could not sign in. Please try again.')
      }
    }
  }

  // If already logged in when the component mounts, redirect immediately.
  if (user) {
    navigate(redirectMap[user.role] ?? '/', { replace: true })
    return null
  }

  return (
    <div className="w-full">
      <AuthHeading title="Welcome back" description="Sign in to track your bookings, documents and messages." />

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <AuthField
          label="Email address"
          type="email"
          icon={Mail}
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register('email')}
        />

        <AuthField
          label="Password"
          icon={Lock}
          passwordToggle
          type="password"
          autoComplete="current-password"
          placeholder="Your password"
          error={errors.password?.message}
          labelAside={
            <Link to="/forgot-password" className="touch-link text-xs font-semibold text-indigo-700 underline underline-offset-2 hover:text-indigo-900">
              Forgot password?
            </Link>
          }
          {...register('password')}
        />

        {formError && <AuthAlert>{formError}</AuthAlert>}

        <Button type="submit" size="xl" className="w-full" isLoading={isLoading}>
          {isLoading ? 'Signing in' : 'Sign in'}
        </Button>
      </form>

      <p className="mt-6 text-sm text-slate-700">
        New to GlobeAdmit?{' '}
        <Link to="/register" className="touch-link font-bold text-indigo-700 underline underline-offset-2 hover:text-indigo-900">
          Create an account
        </Link>
      </p>
    </div>
  )
}
