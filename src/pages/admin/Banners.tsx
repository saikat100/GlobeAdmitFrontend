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
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import {
  getAdminBanners,
  createBanner,
  updateBanner,
  deleteBanner,
  toggleBannerActive,
} from '@/api/admin.api'
import type { Banner } from '@/types'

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
  const map: Record<string, { variant: 'indigo' | 'info' | 'warning' }> = {
    HOME_HERO: { variant: 'indigo' },
    HOME_MID: { variant: 'info' },
    SERVICES_TOP: { variant: 'warning' },
  }
  const cfg = map[position] ?? { variant: 'indigo' }
  const label =
    POSITION_OPTIONS.find((p) => p.value === position)?.label ?? position
  return <Badge variant={cfg.variant}>{label}</Badge>
}

// ─── Toggle Switch ─────────────────────────────────────────────────────────────

function ToggleSwitch({
  checked,
  onChange,
  disabled,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed ${
        checked ? 'bg-indigo-600' : 'bg-slate-200'
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
          checked ? 'translate-x-4' : 'translate-x-0'
        }`}
      />
    </button>
  )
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

        <div className="grid grid-cols-2 gap-4">
          <div className="w-full">
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Position</label>
            <select
              {...register('position')}
              className="w-full h-10 px-3 text-sm rounded-lg border border-slate-200 bg-white text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              {POSITION_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            {errors.position && (
              <p className="mt-1 text-xs text-red-500">{errors.position.message}</p>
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

        <div className="flex items-center gap-3">
          <ToggleSwitch
            checked={isActive}
            onChange={(v) => setValue('isActive', v)}
          />
          <label className="text-sm font-medium text-slate-700">Active</label>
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
                <div key={i} className="flex items-center gap-4 px-5 py-4 animate-pulse">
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
            <div className="py-16 text-center">
              <ImageIcon className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 text-sm">No banners created yet.</p>
              <Button size="sm" className="mt-4" onClick={openCreate} leftIcon={<Plus className="w-4 h-4" />}>
                Create first banner
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-left bg-slate-50">
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Image</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Title</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Position</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Active</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Sort</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {banners.map((banner) => (
                    <tr key={banner.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-3.5">
                        {banner.image ? (
                          <img
                            src={banner.image}
                            alt={banner.title}
                            className="w-20 h-12 rounded-lg object-cover border border-slate-200 flex-shrink-0"
                          />
                        ) : (
                          <div className="w-20 h-12 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                            <ImageIcon className="w-5 h-5 text-slate-400" />
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <div>
                          <span className="font-medium text-slate-800 block">{banner.title}</span>
                          {banner.subtitle && (
                            <span className="text-xs text-slate-400 truncate max-w-[200px] block">
                              {banner.subtitle}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <PositionBadge position={banner.position} />
                      </td>
                      <td className="px-5 py-3.5">
                        <ToggleSwitch
                          checked={banner.isActive}
                          onChange={() => handleToggleActive(banner)}
                          disabled={actionLoading === banner.id}
                        />
                      </td>
                      <td className="px-5 py-3.5 text-slate-600 font-mono text-sm">
                        {banner.sortOrder}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-1.5">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => openEdit(banner)}
                            leftIcon={<Edit2 className="w-3.5 h-3.5" />}
                          >
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setDeleteTarget(banner)}
                            leftIcon={<Trash2 className="w-3.5 h-3.5 text-red-500" />}
                            className="text-red-600 hover:bg-red-50"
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
