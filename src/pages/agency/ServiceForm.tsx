import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useForm, useFieldArray, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Plus, Trash2, ImageOff, Loader2 } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { PageHeader } from '@/components/admin/PageHeader'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Button } from '@/components/ui/Button'
import { createService, updateService } from '@/api/service.api'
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
  const id = `field-${label?.toLowerCase().replace(/\s+/g, '-')}`
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-slate-800">
          {label}
        </label>
      )}
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(
          'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition-[box-shadow,border-color] duration-150',
          'focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600',
          'disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-50',
          error && 'border-danger-600 focus:border-danger-600 focus:ring-danger-600'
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
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1 text-xs font-medium text-danger-700">
          {error}
        </p>
      )}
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
      <p className="text-sm font-semibold text-slate-800">Thumbnail</p>
      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        aria-label={preview ? 'Change thumbnail' : 'Upload thumbnail'}
        className="relative flex h-44 w-full items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 transition-colors hover:border-indigo-600"
      >
        {preview ? (
          <img src={preview} alt="Thumbnail preview" className="h-full w-full object-cover" />
        ) : (
          <span className="flex flex-col items-center gap-2 text-slate-700">
            <ImageOff className="h-7 w-7" aria-hidden="true" />
            <span className="text-sm font-semibold">Upload a thumbnail</span>
          </span>
        )}
        {uploading && (
          <span className="absolute inset-0 flex items-center justify-center bg-white/70" role="status" aria-label="Uploading">
            <Loader2 className="h-6 w-6 animate-spin text-indigo-700 motion-reduce:animate-none" />
          </span>
        )}
      </button>
      <input ref={fileRef} type="file" className="sr-only" tabIndex={-1} aria-hidden="true" accept="image/*" onChange={handleFile} />
      {preview && (
        <button
          type="button"
          onClick={() => {
            setPreview(undefined)
            onChange('')
            if (fileRef.current) fileRef.current.value = ''
          }}
          className="touch-link text-sm font-semibold text-danger-700 hover:underline underline-offset-4"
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
    <fieldset className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <legend className="text-sm font-semibold text-slate-800">{label}</legend>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => fieldArray.append({ value: '' })}
          leftIcon={<Plus className="h-3.5 w-3.5" aria-hidden="true" />}
          aria-label={`Add ${label.toLowerCase().replace(/s$/, '')}`}
        >
          Add
        </Button>
      </div>
      {fieldArray.fields.length === 0 ? (
        <p className="text-sm text-slate-700">None added yet.</p>
      ) : (
        <div className="space-y-2">
          {fieldArray.fields.map((field: { id: string }, index: number) => (
            <div key={field.id} className="flex items-center gap-2">
              <input
                {...registerFn(`${fieldName}.${index}.value` as any)}
                aria-label={`${label.replace(/s$/, '')} ${index + 1}`}
                placeholder={placeholder ?? `Enter ${label.toLowerCase().replace(/s$/, '')}`}
                className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition-[box-shadow,border-color] placeholder:text-slate-500 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600"
              />
              <button
                type="button"
                onClick={() => fieldArray.remove(index)}
                aria-label={`Remove ${label.replace(/s$/, '').toLowerCase()} ${index + 1}`}
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-700 hover:bg-danger-50 hover:text-danger-700"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}
    </fieldset>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

const CURRENCY_OPTIONS = [
  { label: 'BDT (৳)', value: 'BDT' },
  { label: 'USD ($)', value: 'USD' },
] as const

const PRICE_TYPE_OPTIONS = [
  { label: 'Fixed', value: 'FIXED' },
  { label: 'Starting from', value: 'STARTING_FROM' },
  { label: 'Per person', value: 'PER_PERSON' },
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
    () => (isEdit ? apiClient.get<{ data: Service }>(`/services/${id}`).then((r) => r.data.data) : Promise.resolve(null)),
    { immediate: isEdit, deps: [id] }
  )

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: '',
      categoryId: '',
      description: '',
      price: 0,
      priceType: 'FIXED',
      currency: 'BDT',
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
        currency: existingService.currency ?? 'BDT',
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
      setSubmitError(err?.response?.data?.message ?? 'Could not save this service. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const loading = (isEdit && serviceLoading) || catsLoading

  if (loading) {
    return (
      <div className="max-w-3xl space-y-6" aria-busy="true" aria-label="Loading form">
        <div className="h-8 w-1/3 animate-pulse rounded bg-slate-200 motion-reduce:animate-none" />
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-11 animate-pulse rounded bg-slate-100 motion-reduce:animate-none" />
          ))}
        </div>
      </div>
    )
  }

  const currentCurrency = watch('currency')
  const currencyOptions = CURRENCY_OPTIONS.some((o) => o.value === currentCurrency) || !currentCurrency
    ? CURRENCY_OPTIONS
    : [...CURRENCY_OPTIONS, { label: currentCurrency, value: currentCurrency }]

  const group = 'space-y-5 border-t border-slate-200 pt-6'
  const groupTitle = 'font-display text-lg font-bold text-slate-950'

  return (
    <div className="max-w-3xl">
      <PageHeader
        title={isEdit ? 'Edit service' : 'New service'}
        description={isEdit ? 'Update how this service appears to students' : 'Describe a service students can book from your agency'}
      />

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-8 rounded-xl border border-slate-200 bg-white p-5 shadow-card sm:p-8">
        <section className="space-y-5" aria-labelledby="sf-basic">
          <h2 id="sf-basic" className={groupTitle}>Basics</h2>
          <Input
            label="Title"
            placeholder="e.g. Student visa application support"
            error={errors.title?.message}
            aria-invalid={errors.title ? true : undefined}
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
                placeholder="Select a category"
                error={errors.categoryId?.message}
                options={categories.map((c) => ({ label: c.name, value: String(c.id) }))}
              />
            )}
          />
          <Textarea
            label="Description"
            placeholder="What is included, how you work, and what students should expect"
            rows={5}
            error={errors.description?.message}
            aria-invalid={errors.description ? true : undefined}
            {...register('description')}
          />
        </section>

        <section className={group} aria-labelledby="sf-pricing">
          <h2 id="sf-pricing" className={groupTitle}>Pricing</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label="Price"
              type="number"
              step="0.01"
              min="0"
              inputMode="decimal"
              placeholder="0"
              error={errors.price?.message}
              aria-invalid={errors.price ? true : undefined}
              {...register('price', { valueAsNumber: true })}
            />
            <Controller
              name="currency"
              control={control}
              render={({ field }) => (
                <Select
                  label="Currency"
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.currency?.message}
                  options={currencyOptions}
                />
              )}
            />
            <Controller
              name="priceType"
              control={control}
              render={({ field }) => (
                <Select
                  label="Price type"
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.priceType?.message}
                  options={PRICE_TYPE_OPTIONS}
                />
              )}
            />
          </div>
        </section>

        <section className={group} aria-labelledby="sf-duration">
          <h2 id="sf-duration" className={groupTitle}>Duration <span className="text-sm font-normal text-slate-700">(optional)</span></h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Length"
              type="number"
              min="1"
              placeholder="e.g. 7"
              error={errors.duration?.message}
              {...register('duration', { valueAsNumber: true, setValueAs: (v) => (v === '' ? null : Number(v)) })}
            />
            <Input
              label="Unit"
              placeholder="days, weeks, hours"
              error={errors.durationUnit?.message}
              {...register('durationUnit')}
            />
          </div>
        </section>

        <section className={group} aria-labelledby="sf-lists">
          <h2 id="sf-lists" className={groupTitle}>Features and requirements</h2>
          <DynamicList
            label="Features"
            fieldArray={featuresArray}
            fieldName="features"
            registerFn={register}
            placeholder="e.g. Fast processing"
          />
          <DynamicList
            label="Requirements"
            fieldArray={requirementsArray}
            fieldName="requirements"
            registerFn={register}
            placeholder="e.g. Valid passport copy"
          />
        </section>

        <section className={group} aria-labelledby="sf-media">
          <h2 id="sf-media" className={groupTitle}>Media</h2>
          <ThumbnailUpload currentUrl={thumbnailUrl} onChange={setThumbnailUrl} />
        </section>

        <section className={group} aria-labelledby="sf-visibility">
          <h2 id="sf-visibility" className={groupTitle}>Visibility</h2>
          <label className="flex min-h-11 cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              className="h-5 w-5 cursor-pointer rounded border-slate-400 text-indigo-700 focus:ring-indigo-600"
              {...register('isActive')}
            />
            <span className="text-sm font-semibold text-slate-900">Active: visible to students and open for booking</span>
          </label>
        </section>

        {submitError && (
          <div role="alert" className="rounded-lg border border-danger-200 bg-danger-50 px-4 py-3 text-sm font-semibold text-danger-800">
            {submitError}
          </div>
        )}

        <div className="flex items-center justify-between gap-4 border-t border-slate-200 pt-6">
          <Button type="button" variant="ghost-neutral" onClick={() => navigate('/agency/services')} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" isLoading={submitting} disabled={submitting}>
            {isEdit ? 'Save changes' : 'Create service'}
          </Button>
        </div>
      </form>
    </div>
  )
}
