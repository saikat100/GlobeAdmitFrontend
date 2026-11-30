import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useSearchParams } from 'react-router-dom'
import { Lock, CircleCheck, TriangleAlert, ArrowLeft } from 'lucide-react'
import { resetPassword } from '@/api/auth.api'
import { Button } from '@/components/ui/Button'
import { AuthField, AuthHeading, AuthAlert, AuthResult, primaryLinkBtn } from '@/components/auth/AuthField'

// ─── Schema ──────────────────────────────────────────────────────────────────

const resetSchema = z
  .object({
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Must contain at least one number'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  })

type ResetFormData = z.infer<typeof resetSchema>

// ─── Component ────────────────────────────────────────────────────────────────

export default function ResetPassword() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')

  const [submitted, setSubmitted] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetFormData>({
    resolver: zodResolver(resetSchema),
  })

  const onSubmit = async (data: ResetFormData) => {
    if (!token) return
    setFormError(null)
    setIsLoading(true)
    try {
      await resetPassword(token, data.password)
      setSubmitted(true)
    } catch (err: unknown) {
      if (
        typeof err === 'object' &&
        err !== null &&
        'message' in err &&
        typeof (err as { message: unknown }).message === 'string'
      ) {
        setFormError((err as { message: string }).message)
      } else {
        setFormError('Something went wrong. Please try again.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  if (!token) {
    return (
      <div className="w-full">
        <AuthResult title="Invalid reset link" tone="danger" icon={TriangleAlert}>
          This password reset link is missing its token. Request a new one to continue.
        </AuthResult>
        <Link to="/forgot-password" className={primaryLinkBtn}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Request a new link
        </Link>
      </div>
    )
  }

  if (submitted) {
    return (
      <div className="w-full">
        <AuthResult title="Password updated" icon={CircleCheck}>
          Your password has been changed. Sign in with your new password.
        </AuthResult>
        <Link to="/login" className={primaryLinkBtn}>
          Go to sign in
        </Link>
      </div>
    )
  }

  return (
    <div className="w-full">
      <AuthHeading title="Set a new password" description="Choose a new password for your account." />

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <AuthField
          label="New password"
          icon={Lock}
          passwordToggle
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters, with one uppercase letter and one number."
          error={errors.password?.message}
          {...register('password')}
        />
        <AuthField
          label="Confirm new password"
          icon={Lock}
          passwordToggle
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        {formError && <AuthAlert>{formError}</AuthAlert>}

        <Button type="submit" size="xl" className="w-full" isLoading={isLoading}>
          Update password
        </Button>
      </form>
    </div>
  )
}
