import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link } from 'react-router-dom'
import { Mail, MailCheck, ArrowLeft } from 'lucide-react'
import { forgotPassword } from '@/api/auth.api'
import { Button } from '@/components/ui/Button'
import { AuthField, AuthHeading, AuthAlert, AuthResult, primaryLinkBtn } from '@/components/auth/AuthField'

// ─── Schema ──────────────────────────────────────────────────────────────────

const forgotSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
})

type ForgotFormData = z.infer<typeof forgotSchema>

// ─── Component ────────────────────────────────────────────────────────────────

export default function ForgotPassword() {
  const [submitted, setSubmitted] = useState(false)
  const [submittedEmail, setSubmittedEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotFormData>({
    resolver: zodResolver(forgotSchema),
  })

  const onSubmit = async (data: ForgotFormData) => {
    setFormError(null)
    setIsLoading(true)
    try {
      await forgotPassword(data.email)
      setSubmittedEmail(data.email)
      setSubmitted(true)
    } catch (err: unknown) {
      if (err instanceof Error) {
        setFormError(err.message)
      } else if (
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

  if (submitted) {
    return (
      <div className="w-full">
        <AuthResult title="Check your email" icon={MailCheck}>
          <p>
            If an account exists for <span className="font-bold text-slate-950">{submittedEmail}</span>, a password reset link is on its way. Check your inbox and spam folder.
          </p>
          <p className="mt-3">
            Nothing arrived?{' '}
            <button type="button" onClick={() => setSubmitted(false)} className="touch-auto font-bold text-indigo-700 underline underline-offset-2">
              Try again
            </button>
          </p>
        </AuthResult>
        <Link to="/login" className={primaryLinkBtn}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to sign in
        </Link>
      </div>
    )
  }

  return (
    <div className="w-full">
      <AuthHeading title="Forgot your password?" description="Enter the email you registered with and we will send a reset link." />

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

        {formError && <AuthAlert>{formError}</AuthAlert>}

        <Button type="submit" size="xl" className="w-full" isLoading={isLoading}>
          Send reset link
        </Button>
      </form>

      <p className="mt-6 text-sm text-slate-700">
        <Link to="/login" className="touch-link inline-flex items-center gap-1.5 font-bold text-indigo-700 underline underline-offset-2 hover:text-indigo-900">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to sign in
        </Link>
      </p>
    </div>
  )
}
