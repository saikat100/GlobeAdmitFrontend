import React, { useState, useRef } from 'react'
import { Camera, User as UserIcon, CheckCircle, AlertCircle, Eye, EyeOff, X } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import apiClient from '@/api/client'
import { cn } from '@/lib/utils'
import { SafeImage } from '@/components/brand/Placeholders'

// ─── Toast ─────────────────────────────────────────────────────────────────────

type ToastType = 'success' | 'error'

interface ToastState {
  type: ToastType
  message: string
}

function Toast({ toast, onDismiss }: { toast: ToastState; onDismiss: () => void }) {
  return (
    <div
      role={toast.type === 'error' ? 'alert' : 'status'}
      className={cn(
        'fixed bottom-4 left-4 right-4 z-50 flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-semibold shadow-elevated animate-fade-in sm:left-auto sm:right-6 sm:bottom-6 sm:max-w-sm',
        toast.type === 'success'
          ? 'bg-success-50 border-success-200 text-success-800'
          : 'bg-danger-50 border-danger-200 text-danger-800'
      )}
    >
      {toast.type === 'success' ? (
        <CheckCircle className="w-4 h-4 text-success-700 flex-shrink-0" />
      ) : (
        <AlertCircle className="w-4 h-4 text-danger-700 flex-shrink-0" />
      )}
      <span className="flex-1">{toast.message}</span>
      <button
        onClick={onDismiss}
        className="ml-2 flex items-center justify-center rounded-md p-1 text-current hover:bg-black/5"
        aria-label="Dismiss message"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}

// ─── Avatar section ────────────────────────────────────────────────────────────

function AvatarSection({
  name,
  avatarUrl,
  onAvatarChange,
}: {
  name: string
  avatarUrl?: string
  onAvatarChange: (url: string) => void
}) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)

  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('avatar', file)
      const res = await apiClient.post<{ data: { avatar: string } }>('/users/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      const newUrl = res.data?.data?.avatar
      if (newUrl) onAvatarChange(newUrl)
    } catch {
      // silently fail — parent toast handles this
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="flex items-center gap-5">
      <div className="relative flex-shrink-0">
        <SafeImage src={avatarUrl} alt="" className="h-20 w-20 rounded-md border-2 border-slate-200 object-cover" fallback={<><div className="flex h-20 w-20 items-center justify-center rounded-md bg-indigo-700">
            <span className="font-display text-2xl font-extrabold text-white">{initials}</span>
          </div></>} />
      </div>

      <div>
        <p className="text-sm font-semibold text-slate-900">{name}</p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-1.5"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          isLoading={uploading}
          leftIcon={uploading ? undefined : <Camera className="h-3.5 w-3.5" />}
        >
          {uploading ? 'Uploading' : 'Change photo'}
        </Button>
      </div>

      <input
        ref={fileRef}
        type="file"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        accept="image/*"
        onChange={handleFileChange}
      />
    </div>
  )
}

// ─── Password field with toggle ────────────────────────────────────────────────

function PasswordInput({
  label,
  value,
  onChange,
  error,
  placeholder,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  error?: string
  placeholder?: string
}) {
  const [show, setShow] = useState(false)

  return (
    <div className="relative">
      <Input
        label={label}
        type={show ? 'text' : 'password'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        error={error}
        placeholder={placeholder}
        rightIcon={
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="text-slate-600 hover:text-slate-900 transition-colors pointer-events-auto"
            aria-label={show ? 'Hide password' : 'Show password'}
          >
            {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        }
      />
    </div>
  )
}

// ─── Main component ────────────────────────────────────────────────────────────

export default function Profile() {
  const { user } = useAuth()

  // Profile form state
  const [name, setName] = useState(user?.name ?? '')
  const [phone, setPhone] = useState(user?.phone ?? '')
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar ?? '')
  const [savingProfile, setSavingProfile] = useState(false)
  const [profileErrors, setProfileErrors] = useState<{ name?: string }>({})

  // Password form state
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)
  const [passwordErrors, setPasswordErrors] = useState<{
    currentPassword?: string
    newPassword?: string
    confirmPassword?: string
  }>({})

  const [toast, setToast] = useState<ToastState | null>(null)

  const showToast = (type: ToastType, message: string) => {
    setToast({ type, message })
    setTimeout(() => setToast(null), 4000)
  }

  // ── Profile submit ────────────────────────────────────────────────────────

  const handleProfileSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const errors: typeof profileErrors = {}
    if (!name.trim()) errors.name = 'Full name is required'
    if (Object.keys(errors).length) {
      setProfileErrors(errors)
      return
    }
    setProfileErrors({})
    setSavingProfile(true)
    try {
      await apiClient.put('/users/profile', { name: name.trim(), phone: phone.trim() || undefined })
      showToast('success', 'Profile updated successfully.')
    } catch (err: any) {
      showToast('error', err?.response?.data?.message ?? 'Could not update your profile. Please try again.')
    } finally {
      setSavingProfile(false)
    }
  }

  // ── Password submit ───────────────────────────────────────────────────────

  const handlePasswordSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const errors: typeof passwordErrors = {}
    if (!currentPassword) errors.currentPassword = 'Current password is required'
    if (!newPassword || newPassword.length < 8)
      errors.newPassword = 'New password must be at least 8 characters'
    if (newPassword !== confirmPassword) errors.confirmPassword = 'Passwords do not match'
    if (Object.keys(errors).length) {
      setPasswordErrors(errors)
      return
    }
    setPasswordErrors({})
    setSavingPassword(true)
    try {
      await apiClient.patch('/users/me/password', { currentPassword, newPassword })
      showToast('success', 'Password changed successfully.')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err: any) {
      showToast('error', err?.response?.data?.message ?? 'Could not change your password. Check your current password and try again.')
    } finally {
      setSavingPassword(false)
    }
  }

  return (
    <div className="max-w-2xl space-y-8">
      {/* Page header */}
      <div className="border-b border-slate-200 pb-5">
        <h1 className="op-title text-3xl text-slate-950 sm:text-4xl">My profile</h1>
        <p className="mt-1 text-sm text-slate-600">Your account details and password.</p>
      </div>

      {/* Profile card */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <UserIcon className="w-4 h-4 text-slate-600" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-slate-900">Personal information</h2>
          </div>
        </CardHeader>
        <CardBody>
          <form onSubmit={handleProfileSubmit} className="space-y-6">
            {/* Avatar */}
            <AvatarSection
              name={name || user?.name || 'User'}
              avatarUrl={avatarUrl}
              onAvatarChange={(url) => {
                setAvatarUrl(url)
                showToast('success', 'Photo updated successfully.')
              }}
            />

            <div className="border-t border-slate-100" />

            {/* Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="sm:col-span-2">
                <Input
                  label="Full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  error={profileErrors.name}
                  placeholder="Enter your full name"
                />
              </div>

              <div className="sm:col-span-2">
                <Input
                  label="Email address"
                  type="email"
                  value={user?.email ?? ''}
                  disabled
                  helperText="Email cannot be changed here. Write to support@globeadmit.com if you need it updated."
                />
              </div>

              <div className="sm:col-span-2">
                <Input
                  label="Phone number"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+880 1XXX XXXXXX"
                />
              </div>
            </div>

            {/* Account info (read-only) */}
            <div className="bg-slate-50 rounded-lg px-4 py-3 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-700">
              <span>
                Role:{' '}
                <span className="font-medium text-slate-700 capitalize">
                  {user?.role?.toLowerCase() ?? '—'}
                </span>
              </span>
              <span>
                Email verified:{' '}
                <span
                  className={cn(
                    'font-medium',
                    user?.isEmailVerified ? 'text-success-700' : 'text-warning-800'
                  )}
                >
                  {user?.isEmailVerified ? 'Yes' : 'No'}
                </span>
              </span>
            </div>

            <div className="flex justify-end">
              <Button type="submit" isLoading={savingProfile} disabled={savingProfile}>
                Save Changes
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>

      {/* Change Password card */}
      <Card>
        <CardHeader>
          <h2 className="font-display text-base font-bold text-slate-900">Change password</h2>
        </CardHeader>
        <CardBody>
          <form onSubmit={handlePasswordSubmit} className="space-y-5">
            <PasswordInput
              label="Current password"
              value={currentPassword}
              onChange={setCurrentPassword}
              error={passwordErrors.currentPassword}
              placeholder="Enter your current password"
            />
            <PasswordInput
              label="New password"
              value={newPassword}
              onChange={setNewPassword}
              error={passwordErrors.newPassword}
              placeholder="At least 8 characters"
            />
            <PasswordInput
              label="Confirm new password"
              value={confirmPassword}
              onChange={setConfirmPassword}
              error={passwordErrors.confirmPassword}
              placeholder="Re-enter your new password"
            />
            <div className="flex justify-end">
              <Button type="submit" isLoading={savingPassword} disabled={savingPassword}>
                Update Password
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>

      {/* Toast */}
      {toast && <Toast toast={toast} onDismiss={() => setToast(null)} />}
    </div>
  )
}
