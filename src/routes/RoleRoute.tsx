import { Navigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import type { UserRole } from '@/types'

export default function RoleRoute({
  allowedRoles,
  children,
}: {
  allowedRoles: UserRole[]
  children: React.ReactNode
}) {
  const { user } = useAuth()
  if (!user) return null
  if (!allowedRoles.includes(user.role as UserRole)) {
    const redirectMap: Record<string, string> = {
      ADMIN: '/admin',
      AGENCY: '/agency',
      USER: '/dashboard',
    }
    return <Navigate to={redirectMap[user.role] || '/'} replace />
  }
  return <>{children}</>
}
