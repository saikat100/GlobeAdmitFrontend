import { useState, useRef, useEffect, FormEvent } from 'react'
import {
  Building2,
  CheckCircle,
  AlertCircle,
  Camera,
  ShieldCheck,
  Globe,
  Mail,
  Phone,
  MapPin,
  X,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useApi } from '@/hooks/useApi'
import { PageHeader } from '@/components/admin/PageHeader'
import { Section, Row } from './parts'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { updateAgency } from '@/api/agency.api'
import type { Agency } from '@/types'
import { formatDate, cn } from '@/lib/utils'
import apiClient from '@/api/client'

// ─── Toast ─────────────────────────────────────────────────────────────────────

type ToastType = 'success' | 'error'
interface ToastState { type: ToastType; message: string }

function Toast({ toast, onDismiss }: { toast: ToastState; onDismiss: () => void }) {
  return (
    <div
      role={toast.type === 'error' ? 'alert' : 'status'}
      className={cn(
        'fixed inset-x-4 bottom-4 z-50 flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-semibold shadow-elevated sm:inset-x-auto sm:bottom-6 sm:right-6 sm:max-w-sm',
        toast.type === 'success'
          ? 'border-success-200 bg-success-50 text-success-900'
          : 'border-danger-200 bg-danger-50 text-danger-900'
      )}
    >
      {toast.type === 'success' ? (
        <CheckCircle className="h-4 w-4 flex-shrink-0 text-success-700" aria-hidden="true" />
      ) : (
        <AlertCircle className="h-4 w-4 flex-shrink-0 text-danger-700" aria-hidden="true" />
      )}
      <span className="flex-1">{toast.message}</span>
      <button type="button" onClick={onDismiss} aria-label="Dismiss message" className="rounded-md p-1 hover:bg-black/5">
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  )
}

// ─── Image Upload ─────────────────────────────────────────────────────────────

function ImageUpload({
  label,
  currentUrl,
  fallbackIcon,
  onChange,
  shape,
  uploadEndpoint,
  uploadField,
}: {
  label: string
  currentUrl?: string
  fallbackIcon: React.ElementType
  onChange: (url: string) => void
  shape: 'circle' | 'rect'
  uploadEndpoint: string
  uploadField: string
}) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [preview, setPreview] = useState<string | undefined>(currentUrl)
  const FallbackIcon = fallbackIcon

  useEffect(() => {
    setPreview(currentUrl)
  }, [currentUrl])

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const local = URL.createObjectURL(file)
    setPreview(local)
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append(uploadField, file)
      const res = await apiClient.post<{ data: { url: string } }>(uploadEndpoint, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      const uploaded = res.data?.data?.url ?? local
      onChange(uploaded)
      setPreview(uploaded)
    } catch {
      setPreview(currentUrl)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold text-slate-800">{label}</p>
      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        aria-label={preview ? `Change ${label}` : `Upload ${label}`}
        className={cn(
          'touch-auto relative flex items-center justify-center overflow-hidden border-2 border-dashed border-slate-300 bg-slate-50 transition-colors hover:border-indigo-600',
          shape === 'circle' ? 'h-24 w-24 rounded-full' : 'h-36 w-full rounded-xl'
        )}
      >
        {preview ? (
          <img src={preview} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="flex flex-col items-center gap-2 px-2 text-slate-700">
            <FallbackIcon className="h-7 w-7" aria-hidden="true" />
            <span className="text-center text-xs font-semibold">Upload</span>
          </span>
        )}
        {uploading && (
          <span className="absolute inset-0 flex items-center justify-center bg-white/70" role="status" aria-label="Uploading">
            <span className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-indigo-700 border-t-transparent motion-reduce:animate-none" />
          </span>
        )}
      </button>
      <input ref={fileRef} type="file" className="sr-only" tabIndex={-1} aria-hidden="true" accept="image/*" onChange={handleFile} />
      {preview && (
        <button
          type="button"
          onClick={() => { setPreview(undefined); onChange('') }}
          className="touch-link text-sm font-semibold text-danger-700 hover:underline underline-offset-4"
        >
          Remove {label.toLowerCase()}
        </button>
      )}
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function AgencyProfile() {
  const { user } = useAuth()
  const agency = user?.agency

  const [toast, setToast] = useState<ToastState | null>(null)
  const showToast = (type: ToastType, message: string) => {
    setToast({ type, message })
    setTimeout(() => setToast(null), 4000)
  }

  // Form state
  const [name, setName] = useState(agency?.name ?? '')
  const [description, setDescription] = useState(agency?.description ?? '')
  const [address, setAddress] = useState(agency?.address ?? '')
  const [city, setCity] = useState(agency?.city ?? '')
  const [country, setCountry] = useState(agency?.country ?? '')
  const [phone, setPhone] = useState(agency?.phone ?? '')
  const [email, setEmail] = useState(agency?.email ?? '')
  const [website, setWebsite] = useState(agency?.website ?? '')
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState<{ name?: string }>({})

  // Media state
  const [logoUrl, setLogoUrl] = useState(agency?.logo ?? '')
  const [coverUrl, setCoverUrl] = useState(agency?.coverImage ?? '')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const errs: typeof errors = {}
    if (!name.trim()) errs.name = 'Agency name is required'
    if (Object.keys(errs).length) { setErrors(errs); return }
    if (!agency) return
    setErrors({})
    setSaving(true)
    try {
      await updateAgency(agency.id, {
        name: name.trim(),
        description: description.trim() || undefined,
        address: address.trim() || undefined,
        city: city.trim() || undefined,
        country: country.trim() || undefined,
        phone: phone.trim() || undefined,
        email: email.trim() || undefined,
        website: website.trim() || undefined,
        ...(logoUrl ? { logo: logoUrl } : {}),
        ...(coverUrl ? { coverImage: coverUrl } : {}),
      })
      showToast('success', 'Agency profile updated successfully.')
    } catch (err: any) {
      showToast('error', err?.response?.data?.message ?? 'Failed to update profile.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title="Agency profile" description="What clients see on your public agency page" />

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <Section title="Agency information">
          <div className="space-y-5">
            <Input
              label="Agency name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={errors.name}
              aria-invalid={errors.name ? true : undefined}
              required
              placeholder="Your agency name"
              leftIcon={<Building2 className="h-4 w-4" aria-hidden="true" />}
            />
            {errors.name && <p role="alert" className="sr-only">{errors.name}</p>}

            <Textarea
              label="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              placeholder="Your expertise, the countries you cover, how you work with clients"
            />

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Input
                  label="Address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street address"
                  autoComplete="street-address"
                  leftIcon={<MapPin className="h-4 w-4" aria-hidden="true" />}
                />
              </div>
              <Input label="City" value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" />
              <Input label="Country" value={country} onChange={(e) => setCountry(e.target.value)} placeholder="Country" />
              <Input
                label="Phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+880 1XXX-XXXXXX"
                autoComplete="tel"
                leftIcon={<Phone className="h-4 w-4" aria-hidden="true" />}
              />
              <Input
                label="Public email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="contact@youragency.com"
                autoComplete="email"
                leftIcon={<Mail className="h-4 w-4" aria-hidden="true" />}
              />
              <div className="sm:col-span-2">
                <Input
                  label="Website"
                  type="url"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://www.youragency.com"
                  leftIcon={<Globe className="h-4 w-4" aria-hidden="true" />}
                />
              </div>
            </div>

            <div className="flex justify-end">
              <Button type="submit" isLoading={saving} disabled={saving}>
                Save changes
              </Button>
            </div>
          </div>
        </Section>
      </form>

      <Section title="Logo and cover">
        <div className="flex flex-col gap-6 sm:flex-row">
          <ImageUpload
            label="Agency logo"
            currentUrl={logoUrl}
            fallbackIcon={Building2}
            onChange={(url) => {
              setLogoUrl(url)
              if (agency) updateAgency(agency.id, { logo: url }).catch(() => {})
            }}
            shape="circle"
            uploadEndpoint="/agencies/logo"
            uploadField="logo"
          />
          <div className="flex-1">
            <ImageUpload
              label="Cover image"
              currentUrl={coverUrl}
              fallbackIcon={Camera}
              onChange={(url) => {
                setCoverUrl(url)
                if (agency) updateAgency(agency.id, { coverImage: url }).catch(() => {})
              }}
              shape="rect"
              uploadEndpoint="/agencies/cover"
              uploadField="cover"
            />
          </div>
        </div>
        <p className="mt-4 text-xs text-slate-700">Logo 200x200px, cover 1200x400px. JPG, PNG or WebP.</p>
      </Section>

      <Section title="Account details">
        <dl className="divide-y divide-slate-100">
          <Row label={<span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4" aria-hidden="true" />Verification</span>}>
            {agency?.isVerified ? (
              <Badge variant="success">Verified</Badge>
            ) : (
              <Badge variant="warning">Pending verification</Badge>
            )}
          </Row>
          <Row label="Member since">{agency?.createdAt ? formatDate(agency.createdAt) : '-'}</Row>
          <Row label="Agency ID">
            <span className="font-code text-xs">{agency?.id ?? '-'}</span>
          </Row>
          {(agency as any)?.licenseNumber && (
            <Row label="License number">
              <span className="font-code text-xs">{(agency as any).licenseNumber}</span>
            </Row>
          )}
          <Row label="Total bookings"><span className="tabular">{agency?.totalBookings ?? 0}</span></Row>
          <Row label="Average rating">
            <span className="tabular">{agency?.rating?.toFixed(1) ?? '-'}</span>
            <span className="ml-1.5 text-xs font-normal text-slate-700">({agency?.totalReviews ?? 0} reviews)</span>
          </Row>
        </dl>
      </Section>

      {toast && <Toast toast={toast} onDismiss={() => setToast(null)} />}
    </div>
  )
}
