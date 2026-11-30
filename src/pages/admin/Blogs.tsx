import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Plus, BookOpen, Edit2, Trash2, Eye, EyeOff } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { usePagination } from '@/hooks/usePagination'
import { PageHeader } from '@/components/admin/PageHeader'
import { Card, CardBody } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { EmptyState } from '@/components/ui/EmptyState'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import {
  getAdminBlogs,
  createBlog,
  updateBlog,
  deleteBlog,
  publishBlog,
  unpublishBlog,
} from '@/api/admin.api'
import { formatDate } from '@/lib/utils'
import type { Blog, BlogStatus } from '@/types'
import { SafeImage } from '@/components/brand/Placeholders'

// ─── Zod Schema ────────────────────────────────────────────────────────────────

const blogSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  excerpt: z.string().optional(),
  content: z.string().min(10, 'Content must be at least 10 characters'),
  thumbnail: z.string().url('Must be a valid URL').or(z.literal('')).optional(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']),
})

type BlogFormValues = z.infer<typeof blogSchema>

// ─── Status Badge ──────────────────────────────────────────────────────────────

function BlogStatusBadge({ status }: { status: BlogStatus }) {
  const map: Record<BlogStatus, { variant: 'success' | 'warning' | 'secondary'; label: string }> =
    {
      ['PUBLISHED']: { variant: 'success', label: 'Published' },
      ['DRAFT']: { variant: 'warning', label: 'Draft' },
      ['ARCHIVED']: { variant: 'secondary', label: 'Archived' },
    }
  const cfg = map[status] ?? { variant: 'secondary', label: status }
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>
}

// ─── Blog Form Modal ───────────────────────────────────────────────────────────

interface BlogFormModalProps {
  open: boolean
  onClose: () => void
  onSaved: () => void
  editBlog?: Blog | null
}

function BlogFormModal({ open, onClose, onSaved, editBlog }: BlogFormModalProps) {
  const isEdit = Boolean(editBlog)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BlogFormValues>({
    resolver: zodResolver(blogSchema),
    defaultValues: {
      title: '',
      excerpt: '',
      content: '',
      thumbnail: '',
      status: 'DRAFT',
    },
  })

  // Populate form when editing
  useEffect(() => {
    if (editBlog) {
      reset({
        title: editBlog.title,
        excerpt: editBlog.excerpt ?? '',
        content: editBlog.content,
        thumbnail: editBlog.thumbnail ?? '',
        status: editBlog.status,
      })
    } else {
      reset({
        title: '',
        excerpt: '',
        content: '',
        thumbnail: '',
        status: 'DRAFT',
      })
    }
  }, [editBlog, open])

  const onSubmit = async (values: BlogFormValues) => {
    const payload = {
      ...values,
      thumbnail: values.thumbnail || undefined,
    }
    if (isEdit && editBlog) {
      await updateBlog(editBlog.id, payload)
    } else {
      await createBlog(payload)
    }
    onSaved()
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit blog post' : 'New blog post'}
      size="lg"
      className="max-w-2xl"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Title"
          placeholder="Enter post title…"
          error={errors.title?.message}
          {...register('title')}
        />

        <Textarea
          label="Excerpt"
          placeholder="Short description…"
          rows={2}
          error={errors.excerpt?.message}
          {...register('excerpt')}
        />

        <Textarea
          label="Content"
          placeholder="Write your post content…"
          rows={10}
          className="resize-y"
          error={errors.content?.message}
          {...register('content')}
        />

        <Input
          label="Thumbnail URL"
          placeholder="https://example.com/image.jpg"
          error={errors.thumbnail?.message}
          {...register('thumbnail')}
        />

        <div className="w-full">
          <label htmlFor="blog-status" className="block text-sm font-semibold text-slate-800 mb-1.5">Status</label>
          <select
            id="blog-status"
            aria-invalid={errors.status ? true : undefined}
            aria-describedby={errors.status ? 'blog-status-error' : undefined}
            {...register('status')}
            className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600"
          >
            <option value={'DRAFT'}>Draft</option>
            <option value={'PUBLISHED'}>Published</option>
            <option value={'ARCHIVED'}>Archived</option>
          </select>
          {errors.status && (
            <p id="blog-status-error" role="alert" className="mt-1 text-xs font-medium text-danger-700">{errors.status.message}</p>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            {isEdit ? 'Save changes' : 'Create post'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

// ─── Main Component ────────────────────────────────────────────────────────────

export default function AdminBlogs() {
  const [modalOpen, setModalOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<Blog | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Blog | null>(null)
  const [actionLoading, setActionLoading] = useState<number | null>(null)

  const pagination = usePagination(10)

  const { data, loading, execute: reload } = useApi<{
    data: Blog[]
    meta: { total: number; page: number; limit: number; totalPages: number }
  }>(
    () => getAdminBlogs({ page: pagination.page, limit: pagination.limit }),
    { immediate: true, deps: [pagination.page] }
  )

  useEffect(() => {
    if (data?.meta?.total !== undefined) {
      pagination.setTotal(data.meta.total)
    }
  }, [data?.meta?.total])

  const blogs: Blog[] = data?.data ?? []

  const openCreate = () => {
    setEditTarget(null)
    setModalOpen(true)
  }

  const openEdit = (blog: Blog) => {
    setEditTarget(blog)
    setModalOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    setActionLoading(deleteTarget.id)
    try {
      await deleteBlog(deleteTarget.id)
      reload()
    } finally {
      setActionLoading(null)
      setDeleteTarget(null)
    }
  }

  const handleTogglePublish = async (blog: Blog) => {
    setActionLoading(blog.id)
    try {
      if (blog.status === 'PUBLISHED') {
        await unpublishBlog(blog.id)
      } else {
        await publishBlog(blog.id)
      }
      reload()
    } finally {
      setActionLoading(null)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Blog posts"
        action={{ label: 'New post', onClick: openCreate, icon: Plus }}
      />

      {/* Table */}
      <Card>
        <CardBody className="p-0">
          {loading ? (
            <div className="divide-y divide-slate-100">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-4 animate-pulse motion-reduce:animate-none">
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3.5 bg-slate-200 rounded w-2/5" />
                    <div className="h-3 bg-slate-100 rounded w-1/4" />
                  </div>
                  <div className="h-6 w-20 bg-slate-100 rounded-full" />
                  <div className="flex gap-2">
                    <div className="h-8 w-8 bg-slate-100 rounded" />
                    <div className="h-8 w-8 bg-slate-100 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : blogs.length === 0 ? (
            <EmptyState icon={BookOpen} title="No blog posts yet" description="Published posts appear on the public blog." action={{ label: 'Create your first post', onClick: openCreate }} />
          ) : (
            <div className="overflow-x-auto" role="region" aria-label="Blogs table" tabIndex={0}>
              <table className="stack-table w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-left">
                    <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Title</th>
                    <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Status</th>
                    <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Author</th>
                    <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Published</th>
                    <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {blogs.map((blog) => (
                    <tr key={blog.id} className="hover:bg-indigo-50/60 transition-colors">
                      <td data-label="Title" className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <SafeImage src={blog.thumbnail} alt={blog.title} className="w-10 h-10 rounded-lg object-cover border border-slate-200 flex-shrink-0" fallback={<><div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                              <BookOpen className="w-5 h-5 text-slate-600" aria-hidden="true" />
                            </div></>} />
                          <span className="font-medium text-slate-800 truncate max-w-[220px] block">
                            {blog.title}
                          </span>
                        </div>
                      </td>
                      <td data-label="Status" className="px-4 py-3.5">
                        <BlogStatusBadge status={blog.status} />
                      </td>
                      <td data-label="Author" className="px-4 py-3.5 text-slate-600 text-xs">
                        {blog.author?.name ?? '—'}
                      </td>
                      <td data-label="Published" className="px-4 py-3.5 text-slate-500 whitespace-nowrap text-xs">
                        {blog.publishedAt ? formatDate(blog.publishedAt) : '—'}
                      </td>
                      <td data-label="" className="px-4 py-3.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Button
                            size="sm"
                            variant="ghost"
                            aria-label={`Edit ${blog.title}`}
                            onClick={() => openEdit(blog)}
                            leftIcon={<Edit2 className="w-3.5 h-3.5" />}
                          >
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant={blog.status === 'PUBLISHED' ? 'outline' : 'secondary'}
                            aria-label={`${blog.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'} ${blog.title}`}
                            onClick={() => handleTogglePublish(blog)}
                            isLoading={actionLoading === blog.id}
                            leftIcon={
                              blog.status === 'PUBLISHED' ? (
                                <EyeOff className="w-3.5 h-3.5" />
                              ) : (
                                <Eye className="w-3.5 h-3.5" />
                              )
                            }
                          >
                            {blog.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            aria-label={`Delete ${blog.title}`}
                            onClick={() => setDeleteTarget(blog)}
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

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500">
            Page {pagination.page} of {pagination.totalPages}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={pagination.prevPage}
              disabled={!pagination.hasPrev}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={pagination.nextPage}
              disabled={!pagination.hasNext}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      <BlogFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={reload}
        editBlog={editTarget}
      />

      {/* Delete Confirm */}
      <ConfirmDialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete blog post"
        description={`Are you sure you want to delete "${deleteTarget?.title}"? This action cannot be undone.`}
        confirmLabel="Delete"
        isLoading={actionLoading === deleteTarget?.id}
        variant="danger"
      />
    </div>
  )
}
