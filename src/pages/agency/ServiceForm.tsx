import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useForm, useFieldArray, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Plus, Trash2, ImageOff, Loader2 } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { PageHeader } from '@/components/admin/PageHeader'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Button } from '@/components/ui/Button'
import { getServiceBySlug, createService, updateService } from '@/api/service.api'
import { getCategories } from '@/api/category.api'
import type { Service, ServiceCategory } from '@/types'
import { PriceType } from '@/types'
import { cn } from '@/lib/utils'
import apiClient from '@/api/client'

// ─── Schema ────────────────────────────────────────────────────────────────────

const schema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title is too long'),
  categoryId: z.string().min(1, 'Category is required'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  price: z.number().positive('Price must be positive'),
  priceType: z.enum(['FIXED', 'STARTING_FROM', 'PER_PERSON', 'NEGOTIABLE']),
  currency: z.string().min(1, 'Currency is required').max(10),
  duration: z.number().int().positive().optional().nullable(),
  durationUnit: z.string().optional(),
  features: z.array(z.object({ value: z.string() })),
  requirements: z.array(z.object({ value: z.string() })),
  isActive: z.boolean(),
})

type FormValues = z.infer<typeof schema>

// ─── Select component (inline) ────────────────────────────────────────────────

interface SelectProps {
  label?: string
  error?: string
  value: string
  onChange: (v: string) => void
  options: readonly { label: string; value: string }[]
  placeholder?: string
  disabled?: boolean
}

function Select({ label, error, value, onChange, options, placeholder, disabled }: SelectProps) {
  const id = label?.toLowerCase().replace(/\s+/g, '-')
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-slate-700 mb-1.5">
          {label}
        </label>
      )}
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className={cn(
          'w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white text-slate-900 outline-none transition-all duration-150',
          'focus:ring-2 focus:ring-indigo-500 focus:border-transparent',
          'disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-slate-50',
          error && 'border-red-400 focus:ring-red-400'
        )}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  )
}

// ─── Thumbnail Upload ─────────────────────────────────────────────────────────

function ThumbnailUpload({
  currentUrl,
  onChange,
}: {
  currentUrl?: string
  onChange: (url: string) => void
}) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [preview, setPreview] = useState<string | undefined>(currentUrl)

  useEffect(() => {
    setPreview(currentUrl)
  }, [currentUrl])

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const localUrl = URL.createObjectURL(file)
    setPreview(localUrl)
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await apiClient.post<{ data: { url: string } }>('/uploads', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      const uploaded = res.data?.data?.url ?? localUrl
      onChange(uploaded)
      setPreview(uploaded)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-slate-700">Thumbnail</label>
      <div
        onClick={() => fileRef.current?.click()}
        className="relative w-full h-40 rounded-xl border-2 border-dashed border-slate-200 overflow-hidden cursor-pointer hover:border-indigo-300 transition-colors flex items-center justify-center bg-slate-50"
      >
        {preview ? (
          <img src={preview} alt="Thumbnail preview" className="w-full h-full object-cover" />
        ) : (
          <div className="flex flex-col items-center gap-2 text-slate-400">
            <ImageOff className="w-8 h-8" />
            <span className="text-xs">Click to upload thumbnail</span>
          </div>
        )}
        {uploading && (
          <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
          </div>
        )}
      </div>
      <input
        ref={fileRef}
        type="file"
        className="hidden"
        accept="image/*"
        onChange={handleFile}
      />
      {preview && (
        <button
          type="button"
          onClick={() => {
            setPreview(undefined)
            onChange('')
            if (fileRef.current) fileRef.current.value = ''
          }}
          className="text-xs text-red-500 hover:text-red-600 font-medium"
        >
          Remove thumbnail
        </button>
      )}
    </div>
  )
}

// ─── Dynamic List ─────────────────────────────────────────────────────────────

function DynamicList({
  label,
  fieldArray,
  fieldName,
  registerFn,
  placeholder,
}: {
  label: string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  fieldArray: any
  fieldName: 'features' | 'requirements'
  registerFn: ReturnType<typeof useForm<FormValues>>['register']
  placeholder?: string
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-slate-700">{label}</label>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => fieldArray.append({ value: '' })}
          leftIcon={<Plus className="w-3.5 h-3.5" />}
        >
          Add
        </Button>
      </div>
      {fieldArray.fields.length === 0 ? (
        <p className="text-xs text-slate-400 italic">No {label.toLowerCase()} added yet.</p>
      ) : (
        <div className="space-y-2">
          {fieldArray.fields.map((field: { id: string }, index: number) => (
            <div key={field.id} className="flex items-center gap-2">
              <input
                {...registerFn(`${fieldName}.${index}.value` as any)}
                placeholder={placeholder ?? `Enter ${label.toLowerCase().replace(/s$/, '')}…`}
                className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              />
              <button
                type="button"
                onClick={() => fieldArray.remove(index)}
                className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

const PRICE_TYPE_OPTIONS = [
  { label: 'Fixed', value: 'FIXED' },
  { label: 'Starting From', value: 'STARTING_FROM' },
  { label: 'Per Person', value: 'PER_PERSON' },
  { label: 'Negotiable', value: 'NEGOTIABLE' },
] as const

type PriceTypeOptionValue = (typeof PRICE_TYPE_OPTIONS)[number]['value']

function normalizePriceType(priceType?: PriceType | null): PriceTypeOptionValue {
  return PRICE_TYPE_OPTIONS.find((option) => option.value === priceType)?.value ?? PRICE_TYPE_OPTIONS[0].value
}

export default function ServiceForm() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const isEdit = !!id

  const [thumbnailUrl, setThumbnailUrl] = useState<string | undefined>(undefined)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  // Categories
  const { data: categoriesResp, loading: catsLoading } = useApi<ServiceCategory[]>(
    () => getCategories(),
    { immediate: true }
  )
  const categories: ServiceCategory[] = categoriesResp ?? []

  // Existing service (edit mode)
  const { data: existingService, loading: serviceLoading } = useApi<Service | null>(
    () => (isEdit ? getServiceBySlug(id!) : Promise.resolve(null)),
    { immediate: isEdit, deps: [id] }
  )

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: '',
      categoryId: '',
      description: '',
      price: 0,
      priceType: 'FIXED',
      currency: 'USD',
      duration: null,
      durationUnit: '',
      features: [],
      requirements: [],
      isActive: true,
    },
  })

  const featuresArray = useFieldArray({ control, name: 'features' })
  const requirementsArray = useFieldArray({ control, name: 'requirements' })

  // Prefill on edit
  useEffect(() => {
    if (existingService) {
      reset({
        title: existingService.title ?? '',
        categoryId: String(existingService.categoryId ?? ''),
        description: existingService.description ?? '',
        price: existingService.price ?? 0,
        priceType: normalizePriceType(existingService.priceType),
        currency: existingService.currency ?? 'USD',
        duration: existingService.duration ?? null,
        durationUnit: existingService.durationUnit ?? '',
        features: (existingService.features ?? []).map((v: string) => ({ value: v })),
        requirements: (existingService.requirements ?? []).map((v: string) => ({ value: v })),
        isActive: existingService.isActive ?? true,
      })
      setThumbnailUrl(existingService.thumbnail ?? undefined)
    }
  }, [existingService, reset])

  const onSubmit = async (values: FormValues) => {
    setSubmitting(true)
    setSubmitError(null)
    try {
      const payload = {
        title: values.title,
        categoryId: Number(values.categoryId),
        description: values.description,
        price: values.price,
        priceType: values.priceType,
        currency: values.currency,
        duration: values.duration ?? undefined,
        durationUnit: values.durationUnit || undefined,
        features: values.features.map((f) => f.value).filter(Boolean),
        requirements: values.requirements.map((r) => r.value).filter(Boolean),
        isActive: values.isActive,
        ...(thumbnailUrl ? { thumbnail: thumbnailUrl } : {}),
      }

      if (isEdit) {
        await updateService(Number(id), payload)
      } else {
        await createService(payload)
      }

      navigate('/agency/services')
    } catch (err: any) {
      setSubmitError(err?.response?.data?.message ?? 'Failed to save service. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const loading = (isEdit && serviceLoading) || catsLoading

  if (loading) {
    return (
      <div className="max-w-2xl space-y-6 animate-pulse">
        <div className="h-8 bg-slate-200 rounded w-1/3" />
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-10 bg-slate-100 rounded" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader
        title={isEdit ? 'Edit Service' : 'New Service'}
        description={isEdit ? 'Update your service details' : 'Create a new service for clients to book'}
      />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Info */}
        <Card>
          <CardHeader>
            <h2 className="text-sm font-semibold text-slate-700">Basic Information</h2>
          </CardHeader>
          <CardBody className="space-y-5">
            <Input
              label="Title"
              placeholder="e.g. Business Visa Application"
              error={errors.title?.message}
              {...register('title')}
            />

            <Controller
              name="categoryId"
              control={control}
              render={({ field }) => (
                <Select
                  label="Category"
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="Select a category…"
                  error={errors.categoryId?.message}
                  options={categories.map((c) => ({ label: c.name, value: String(c.id) }))}
                />
              )}
            />

            <Textarea
              label="Description"
              placeholder="Describe the service in detail…"
              rows={5}
              error={errors.description?.message}
              {...register('description')}
            />
          </CardBody>
        </Card>

        {/* Pricing */}
        <Card>
          <CardHeader>
            <h2 className="text-sm font-semibold text-slate-700">Pricing</h2>
          </CardHeader>
          <CardBody className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Price"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                error={errors.price?.message}
                {...register('price', { valueAsNumber: true })}
              />
              <Input
                label="Currency"
                placeholder="USD"
                error={errors.currency?.message}
                {...register('currency')}
              />
            </div>

            <Controller
              name="priceType"
              control={control}
              render={({ field }) => (
                <Select
                  label="Price Type"
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.priceType?.message}
                  options={PRICE_TYPE_OPTIONS}
                />
              )}
            />
          </CardBody>
        </Card>

        {/* Duration */}
        <Card>
          <CardHeader>
            <h2 className="text-sm font-semibold text-slate-700">Duration (optional)</h2>
          </CardHeader>
          <CardBody className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Duration"
                type="number"
                min="1"
                placeholder="e.g. 7"
                error={errors.duration?.message}
                {...register('duration', { valueAsNumber: true, setValueAs: (v) => (v === '' ? null : Number(v)) })}
              />
              <Input
                label="Unit"
                placeholder="e.g. days, hours, weeks"
                error={errors.durationUnit?.message}
                {...register('durationUnit')}
              />
            </div>
          </CardBody>
        </Card>

        {/* Features & Requirements */}
        <Card>
          <CardHeader>
            <h2 className="text-sm font-semibold text-slate-700">Features & Requirements</h2>
          </CardHeader>
          <CardBody className="space-y-6">
            <DynamicList
              label="Features"
              fieldArray={featuresArray}
              fieldName="features"
              registerFn={register}
              placeholder="e.g. Fast processing time"
            />
            <div className="border-t border-slate-100" />
            <DynamicList
              label="Requirements"
              fieldArray={requirementsArray}
              fieldName="requirements"
              registerFn={register}
              placeholder="e.g. Valid passport copy"
            />
          </CardBody>
        </Card>

        {/* Media */}
        <Card>
          <CardHeader>
            <h2 className="text-sm font-semibold text-slate-700">Media</h2>
          </CardHeader>
          <CardBody>
            <ThumbnailUpload currentUrl={thumbnailUrl} onChange={setThumbnailUrl} />
          </CardBody>
        </Card>

        {/* Settings */}
        <Card>
          <CardHeader>
            <h2 className="text-sm font-semibold text-slate-700">Settings</h2>
          </CardHeader>
          <CardBody>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                {...register('isActive')}
              />
              <span className="text-sm font-medium text-slate-700">
                Service is active (visible to clients)
              </span>
            </label>
          </CardBody>
        </Card>

        {/* Error */}
        {submitError && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {submitError}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between gap-4 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/agency/services')}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button type="submit" isLoading={submitting} disabled={submitting}>
            {isEdit ? 'Save Changes' : 'Create Service'}
          </Button>
        </div>
      </form>
    </div>
  )
}
