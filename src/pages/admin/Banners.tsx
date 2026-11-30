import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Plus, Image as ImageIcon, Edit2, Trash2 } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { PageHeader } from '@/components/admin/PageHeader'
import { Card, CardBody } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { EmptyState } from '@/components/ui/EmptyState'
import { ToggleSwitch } from '@/components/admin/ToggleSwitch'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import {
  getAdminBanners,
  createBanner,
  updateBanner,
  deleteBanner,
  toggleBannerActive,
} from '@/api/admin.api'
import type { Banner } from '@/types'
import { SafeImage } from '@/components/brand/Placeholders'

// ─── Constants ────────────────────────────────────────────────────────────────

const POSITION_OPTIONS = [
  { value: 'HOME_HERO', label: 'Home Hero' },
  { value: 'HOME_MID', label: 'Home Mid' },
  { value: 'SERVICES_TOP', label: 'Services Top' },
]

// ─── Zod Schema ────────────────────────────────────────────────────────────────

const bannerSchema = z.object({
  title: z.string().min(2, 'Title must be at least 2 characters'),
  subtitle: z.string().optional(),
  image: z.string().url('Must be a valid image URL'),
  link: z.string().url('Must be a valid URL').or(z.literal('')).optional(),
  position: z.string().min(1, 'Position is required'),
  isActive: z.boolean(),
  sortOrder: z.coerce.number().int().min(0, 'Sort order must be 0 or greater'),
})

type BannerFormInput = z.input<typeof bannerSchema>
type BannerFormValues = z.output<typeof bannerSchema>

// ─── Position Badge ────────────────────────────────────────────────────────────

function PositionBadge({ position }: { position: string }) {
  const map: Record<string, { variant: 'indigo' | 'info' | 'signal' }> = {
    HOME_HERO: { variant: 'indigo' },
    HOME_MID: { variant: 'info' },
    SERVICES_TOP: { variant: 'signal' },
  }
  const cfg = map[position] ?? { variant: 'indigo' }
  const label =
    POSITION_OPTIONS.find((p) => p.value === position)?.label ?? position
  return <Badge variant={cfg.variant}>{label}</Badge>
}

// ─── Banner Form Modal ─────────────────────────────────────────────────────────

interface BannerFormModalProps {
  open: boolean
  onClose: () => void
  onSaved: () => void
  editBanner?: Banner | null
}

function BannerFormModal({ open, onClose, onSaved, editBanner }: BannerFormModalProps) {
  const isEdit = Boolean(editBanner)

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<BannerFormInput, any, BannerFormValues>({
    resolver: zodResolver(bannerSchema),
    defaultValues: {
      title: '',
      subtitle: '',
      image: '',
      link: '',
      position: 'HOME_HERO',
      isActive: true,
      sortOrder: 0,
    },
  })

  const isActive = watch('isActive')

  useEffect(() => {
    if (editBanner) {
      reset({
        title: editBanner.title,
        subtitle: editBanner.subtitle ?? '',
        image: editBanner.image,
        link: editBanner.link ?? '',
        position: editBanner.position,
        isActive: editBanner.isActive,
        sortOrder: editBanner.sortOrder,
      })
    } else {
      reset({
        title: '',
        subtitle: '',
        image: '',
        link: '',
        position: 'HOME_HERO',
        isActive: true,
        sortOrder: 0,
      })
    }
  }, [editBanner, open])

  const onSubmit = async (values: BannerFormValues) => {
    const payload = {
      ...values,
      link: values.link || undefined,
      subtitle: values.subtitle || undefined,
    }
    if (isEdit && editBanner) {
      await updateBanner(editBanner.id, payload)
    } else {
      await createBanner(payload)
    }
    onSaved()
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit Banner' : 'New Banner'}
      size="lg"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Title"
          placeholder="Banner title…"
          error={errors.title?.message}
          {...register('title')}
        />

        <Input
          label="Subtitle"
          placeholder="Optional subtitle…"
          error={errors.subtitle?.message}
          {...register('subtitle')}
        />

        <Input
          label="Image URL"
          placeholder="https://example.com/banner.jpg"
          error={errors.image?.message}
          {...register('image')}
        />

        <Input
          label="Link URL"
          placeholder="https://example.com/destination"
          error={errors.link?.message}
          {...register('link')}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="w-full">
            <label htmlFor="banner-position" className="block text-sm font-semibold text-slate-800 mb-1.5">Position</label>
            <select
              id="banner-position"
              aria-invalid={errors.position ? true : undefined}
              aria-describedby={errors.position ? 'banner-position-error' : undefined}
              {...register('position')}
              className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600"
            >
              {POSITION_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            {errors.position && (
              <p id="banner-position-error" role="alert" className="mt-1 text-xs font-medium text-danger-700">{errors.position.message}</p>
            )}
          </div>

          <Input
            label="Sort Order"
            type="number"
            min={0}
            placeholder="0"
            error={errors.sortOrder?.message}
            {...register('sortOrder')}
          />
        </div>

        <div className="flex items-center gap-2">
          <ToggleSwitch
            label="Banner is active"
            checked={isActive}
            onChange={(v) => setValue('isActive', v)}
          />
          <span className="text-sm font-semibold text-slate-800">{isActive ? 'Active: shown on the site' : 'Inactive: hidden'}</span>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            {isEdit ? 'Save Changes' : 'Create Banner'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

// ─── Main Component ────────────────────────────────────────────────────────────

export default function AdminBanners() {
  const [modalOpen, setModalOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<Banner | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Banner | null>(null)
  const [actionLoading, setActionLoading] = useState<number | null>(null)

  const { data, loading, execute: reload } = useApi<Banner[]>(
    () => getAdminBanners(),
    { immediate: true }
  )

  const banners: Banner[] = data ?? []

  const openCreate = () => {
    setEditTarget(null)
    setModalOpen(true)
  }

  const openEdit = (banner: Banner) => {
    setEditTarget(banner)
    setModalOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    setActionLoading(deleteTarget.id)
    try {
      await deleteBanner(deleteTarget.id)
      reload()
    } finally {
      setActionLoading(null)
      setDeleteTarget(null)
    }
  }

  const handleToggleActive = async (banner: Banner) => {
    setActionLoading(banner.id)
    try {
      await toggleBannerActive(banner.id, !banner.isActive)
      reload()
    } finally {
      setActionLoading(null)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Banners"
        description="Manage promotional banners across the platform"
        action={{ label: 'New Banner', onClick: openCreate, icon: Plus }}
      />

      {/* Table */}
      <Card>
        <CardBody className="p-0">
          {loading ? (
            <div className="divide-y divide-slate-100">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-4 animate-pulse motion-reduce:animate-none">
                  <div className="w-16 h-10 rounded-lg bg-slate-200 flex-shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3.5 bg-slate-200 rounded w-1/3" />
                    <div className="h-3 bg-slate-100 rounded w-1/5" />
                  </div>
                  <div className="h-6 w-20 bg-slate-100 rounded-full" />
                  <div className="h-5 w-9 bg-slate-100 rounded-full" />
                </div>
              ))}
            </div>
          ) : banners.length === 0 ? (
            <EmptyState icon={ImageIcon} title="No banners created yet" description="Banners appear in the position you choose on the public site." action={{ label: 'Create first banner', onClick: openCreate }} />
          ) : (
            <div className="overflow-x-auto" role="region" aria-label="Banners table" tabIndex={0}>
              <table className="stack-table w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-left">
                    <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Image</th>
                    <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Title</th>
                    <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Position</th>
                    <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Active</th>
                    <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Sort</th>
                    <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {banners.map((banner) => (
                    <tr key={banner.id} className="hover:bg-indigo-50/60 transition-colors">
                      <td data-label="Image" className="px-4 py-3.5">
                        <SafeImage src={banner.image} alt={banner.title} className="w-20 h-12 rounded-lg object-cover border border-slate-200 flex-shrink-0" fallback={<><div className="w-20 h-12 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                            <ImageIcon className="w-5 h-5 text-slate-600" aria-hidden="true" />
                          </div></>} />
                      </td>
                      <td data-label="Title" className="px-4 py-3.5">
                        <div>
                          <span className="font-medium text-slate-800 block">{banner.title}</span>
                          {banner.subtitle && (
                            <span className="text-xs text-slate-600 truncate max-w-[200px] block">
                              {banner.subtitle}
                            </span>
                          )}
                        </div>
                      </td>
                      <td data-label="Position" className="px-4 py-3.5">
                        <PositionBadge position={banner.position} />
                      </td>
                      <td data-label="Active" className="px-4 py-3.5">
                        <ToggleSwitch
                          label={`Active: ${banner.title}`}
                          checked={banner.isActive}
                          onChange={() => handleToggleActive(banner)}
                          disabled={actionLoading === banner.id}
                        />
                      </td>
                      <td data-label="Sort" className="px-4 py-3.5 text-slate-800 font-code text-sm">
                        {banner.sortOrder}
                      </td>
                      <td data-label="" className="px-4 py-3.5">
                        <div className="flex items-center gap-1.5">
                          <Button
                            size="sm"
                            variant="ghost"
                            aria-label={`Edit ${banner.title}`}
                            onClick={() => openEdit(banner)}
                            leftIcon={<Edit2 className="w-3.5 h-3.5" />}
                          >
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            aria-label={`Delete ${banner.title}`}
                            onClick={() => setDeleteTarget(banner)}
                            leftIcon={<Trash2 className="w-3.5 h-3.5 text-danger-700" />}
                            className="text-danger-700 hover:bg-danger-50"
                          >
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>

      {/* Create / Edit Modal */}
      <BannerFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={reload}
        editBanner={editTarget}
      />

      {/* Delete Confirm */}
      <ConfirmDialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Banner"
        description={`Are you sure you want to delete "${deleteTarget?.title}"? This cannot be undone.`}
        confirmLabel="Delete"
        isLoading={actionLoading === deleteTarget?.id}
        variant="danger"
      />
    </div>
  )
}
