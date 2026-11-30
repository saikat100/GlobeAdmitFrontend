import React, { useState, useRef } from 'react'
import { Camera, User as UserIcon, CheckCircle, AlertCircle, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import apiClient from '@/api/client'
import { cn } from '@/lib/utils'

// ─── Toast ─────────────────────────────────────────────────────────────────────

type ToastType = 'success' | 'error'

interface ToastState {
  type: ToastType
  message: string
}

function Toast({ toast, onDismiss }: { toast: ToastState; onDismiss: () => void }) {
  return (
    <div
      className={cn(
        'fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-xl px-4 py-3 shadow-lg border text-sm font-medium animate-fade-in max-w-sm',
        toast.type === 'success'
          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
          : 'bg-red-50 border-red-200 text-red-800'
      )}
    >
      {toast.type === 'success' ? (
        <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0" />
      ) : (
        <AlertCircle className="w-4 h-4 text-red-700 flex-shrink-0" />
      )}
      <span>{toast.message}</span>
      <button
        onClick={onDismiss}
        className="ml-2 text-current opacity-60 hover:opacity-100 transition-opacity"
      >
        ✕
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
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={name}
            className="w-20 h-20 rounded-full object-cover border-2 border-slate-200"
          />
        ) : (
          <div className="w-20 h-20 rounded-full bg-indigo-100 flex items-center justify-center">
            <span className="text-2xl font-bold text-indigo-600">{initials}</span>
          </div>
        )}
        <button
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="absolute -bottom-1 -right-1 w-7 h-7 bg-white rounded-full border border-slate-200 flex items-center justify-center shadow-sm hover:bg-slate-50 transition-colors disabled:opacity-50"
          aria-label="Change photo"
        >
          {uploading ? (
            <span className="inline-block w-3.5 h-3.5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          ) : (
            <Camera className="w-3.5 h-3.5 text-slate-500" />
          )}
        </button>
      </div>

      <div>
        <p className="text-sm font-semibold text-slate-900">{name}</p>
        <button
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="text-xs text-indigo-600 hover:text-indigo-700 font-medium mt-0.5 disabled:opacity-50 transition-colors"
        >
          {uploading ? 'Uploading…' : 'Change Photo'}
        </button>
      </div>

      <input
        ref={fileRef}
        type="file"
        className="hidden"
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
            className="text-slate-400 hover:text-slate-600 transition-colors pointer-events-auto"
            tabIndex={-1}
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
      showToast('error', err?.response?.data?.message ?? 'Failed to update profile.')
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
      showToast('error', err?.response?.data?.message ?? 'Failed to change password.')
    } finally {
      setSavingPassword(false)
    }
  }

  return (
    <div className="max-w-2xl space-y-8">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
        <p className="text-sm text-slate-500 mt-1">Manage your account information and security</p>
      </div>

      {/* Profile card */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <UserIcon className="w-4 h-4 text-slate-500" />
            <h2 className="text-sm font-semibold text-slate-700">Personal Information</h2>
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
                  label="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  error={profileErrors.name}
                  placeholder="Enter your full name"
                />
              </div>

              <div className="sm:col-span-2">
                <Input
                  label="Email Address"
                  type="email"
                  value={user?.email ?? ''}
                  disabled
                  helperText="Email cannot be changed. Contact support if needed."
                />
              </div>

              <div className="sm:col-span-2">
                <Input
                  label="Phone Number"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                />
              </div>
            </div>

            {/* Account info (read-only) */}
            <div className="bg-slate-50 rounded-lg px-4 py-3 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-500">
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
                    user?.isEmailVerified ? 'text-emerald-600' : 'text-amber-600'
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
          <h2 className="text-sm font-semibold text-slate-700">Change Password</h2>
        </CardHeader>
        <CardBody>
          <form onSubmit={handlePasswordSubmit} className="space-y-5">
            <PasswordInput
              label="Current Password"
              value={currentPassword}
              onChange={setCurrentPassword}
              error={passwordErrors.currentPassword}
              placeholder="Enter your current password"
            />
            <PasswordInput
              label="New Password"
              value={newPassword}
              onChange={setNewPassword}
              error={passwordErrors.newPassword}
              placeholder="At least 8 characters"
            />
            <PasswordInput
              label="Confirm New Password"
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
