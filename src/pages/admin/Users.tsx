import { useState, useEffect } from 'react'
import { Search, ShieldBan, ShieldCheck, Users as UsersIcon } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { useDebounce } from '@/hooks/useDebounce'
import { usePagination } from '@/hooks/usePagination'
import { PageHeader } from '@/components/admin/PageHeader'
import { Card, CardBody } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { Input } from '@/components/ui/Input'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { getAdminUsers, updateUserStatus } from '@/api/admin.api'
import { formatDate } from '@/lib/utils'
import type { User } from '@/types'
import { UserRole } from '@/types'
import { SafeImage } from '@/components/brand/Placeholders'

// ─── Helpers ───────────────────────────────────────────────────────────────────

function RoleBadge({ role }: { role: UserRole }) {
  const map: Record<UserRole, { variant: 'indigo' | 'signal' | 'secondary'; label: string }> = {
    ['USER']: { variant: 'indigo', label: 'Student or guardian' },
    ['AGENCY']: { variant: 'signal', label: 'Agency' },
    ['ADMIN']: { variant: 'secondary', label: 'Admin' },
  }
  const cfg = map[role] ?? { variant: 'indigo', label: role }
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>
}

function StatusBadge({ active }: { active: boolean }) {
  return active ? (
    <Badge variant="success">Active</Badge>
  ) : (
    <Badge variant="danger">Banned</Badge>
  )
}

// ─── Component ─────────────────────────────────────────────────────────────────

export default function AdminUsers() {
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState<string>('ALL')
  const [statusFilter, setStatusFilter] = useState<string>('ALL')
  const [banTarget, setBanTarget] = useState<User | null>(null)
  const [actionLoading, setActionLoading] = useState<number | null>(null)

  const debouncedSearch = useDebounce(search, 400)
  const pagination = usePagination(10)

  const { data, loading, execute: reload } = useApi<{
    data: User[]
    meta: { total: number; page: number; limit: number; totalPages: number }
  }>(
    () =>
      getAdminUsers({
        page: pagination.page,
        limit: pagination.limit,
        search: debouncedSearch || undefined,
        role: roleFilter !== 'ALL' ? roleFilter : undefined,
        isActive: statusFilter === 'Active' ? true : statusFilter === 'Banned' ? false : undefined,
      }),
    { immediate: true, deps: [pagination.page, debouncedSearch, roleFilter, statusFilter] }
  )

  // Sync total into pagination
  useEffect(() => {
    if (data?.meta?.total !== undefined) {
      pagination.setTotal(data.meta.total)
    }
  }, [data?.meta?.total])

  // Reset page on filter change
  useEffect(() => {
    pagination.reset()
  }, [debouncedSearch, roleFilter, statusFilter])

  const users: User[] = data?.data ?? []
  const total = data?.meta?.total ?? 0

  const handleBanConfirm = async () => {
    if (!banTarget) return
    setActionLoading(banTarget.id)
    try {
      await updateUserStatus(banTarget.id, false)
      reload()
    } finally {
      setActionLoading(null)
      setBanTarget(null)
    }
  }

  const handleUnban = async (user: User) => {
    setActionLoading(user.id)
    try {
      await updateUserStatus(user.id, true)
      reload()
    } finally {
      setActionLoading(null)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users"
        description={
          total > 0 ? `${total.toLocaleString()} users registered` : undefined
        }
      />

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 min-w-0">
          <Input
            aria-label="Search users"
            placeholder="Search by name or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search className="w-4 h-4" />}
          />
        </div>

        <select
          aria-label="Filter by role"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="h-10 min-w-[150px] rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600"
        >
          <option value="ALL">All roles</option>
          <option value="USER">User</option>
          <option value="AGENCY">Agency</option>
          <option value="ADMIN">Admin</option>
        </select>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 min-w-[150px] rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600"
        >
          <option value="ALL">All status</option>
          <option value="Active">Active</option>
          <option value="Banned">Banned</option>
        </select>
      </div>

      {/* Table */}
      <Card>
        <CardBody className="p-0">
          {loading ? (
            <div className="divide-y divide-slate-100">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-4 animate-pulse motion-reduce:animate-none">
                  <div className="w-9 h-9 rounded-full bg-slate-200 flex-shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3.5 bg-slate-200 rounded w-1/3" />
                    <div className="h-3 bg-slate-100 rounded w-1/2" />
                  </div>
                  <div className="h-6 w-14 bg-slate-100 rounded-full" />
                  <div className="h-6 w-14 bg-slate-100 rounded-full" />
                </div>
              ))}
            </div>
          ) : users.length === 0 ? (
            <EmptyState icon={UsersIcon} title="No users found" description="Adjust the search or filters." />
          ) : (
            <div className="overflow-x-auto" role="region" aria-label="Users table" tabIndex={0}>
              <table className="stack-table w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-left">
                    <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">User</th>
                    <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Email</th>
                    <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Role</th>
                    <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Status</th>
                    <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Joined</th>
                    <th scope="col" className="px-4 py-3 text-left font-display text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((user) => (
                    <tr key={user.id} className="hover:bg-indigo-50/60 transition-colors">
                      <td data-label="User" className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <SafeImage src={user.avatar} alt={user.name} className="w-9 h-9 rounded-full object-cover border border-slate-200 flex-shrink-0" fallback={<><div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
                              <span className="text-xs font-bold text-indigo-700">
                                {user.name.charAt(0).toUpperCase()}
                              </span>
                            </div></>} />
                          <span className="font-medium text-slate-800 truncate max-w-[140px]">
                            {user.name}
                          </span>
                        </div>
                      </td>
                      <td data-label="Email" className="px-4 py-3.5 text-slate-600 text-xs">{user.email}</td>
                      <td data-label="Role" className="px-4 py-3.5">
                        <RoleBadge role={user.role} />
                      </td>
                      <td data-label="Status" className="px-4 py-3.5">
                        <StatusBadge active={user.isActive} />
                      </td>
                      <td data-label="Joined" className="px-4 py-3.5 text-slate-500 whitespace-nowrap text-xs">
                        {formatDate(user.createdAt)}
                      </td>
                      <td data-label="" className="px-4 py-3.5">
                        {user.isActive ? (
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => setBanTarget(user)}
                            isLoading={actionLoading === user.id}
                            leftIcon={<ShieldBan className="w-3.5 h-3.5" />}
                          >
                            Ban
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="success"
                            onClick={() => handleUnban(user)}
                            isLoading={actionLoading === user.id}
                            leftIcon={<ShieldCheck className="w-3.5 h-3.5" />}
                          >
                            Unban
                          </Button>
                        )}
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

      {/* Ban Confirm Dialog */}
      <ConfirmDialog
        open={banTarget !== null}
        onClose={() => setBanTarget(null)}
        onConfirm={handleBanConfirm}
        title="Ban user"
        description={`Are you sure you want to ban "${banTarget?.name}"? They will lose access to the platform.`}
        confirmLabel="Ban User"
        isLoading={actionLoading === banTarget?.id}
        variant="danger"
      />
    </div>
  )
}
