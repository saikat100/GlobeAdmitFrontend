import { useState, useRef, useEffect } from 'react'
import { Outlet, useLocation, Link } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  Building2,
  Calendar,
  Briefcase,
  BookOpen,
  Image,
  Settings,
  Menu,
  Bell,
  ChevronDown,
  LogOut,
  User,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import Sidebar from '@/components/common/Sidebar'

const sidebarItems = [
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { label: 'Users', href: '/admin/users', icon: Users },
  { label: 'Agencies', href: '/admin/agencies', icon: Building2 },
  { label: 'Bookings', href: '/admin/bookings', icon: Calendar },
  { label: 'Services', href: '/admin/services', icon: Briefcase },
  { label: 'Blogs', href: '/admin/blogs', icon: BookOpen },
  { label: 'Banners', href: '/admin/banners', icon: Image },
  { label: 'Settings', href: '/admin/settings', icon: Settings },
]

function buildBreadcrumb(pathname: string): string[] {
  const segments = pathname.split('/').filter(Boolean)
  return segments.map((seg) => seg.charAt(0).toUpperCase() + seg.slice(1))
}

export default function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const location = useLocation()
  const { user, logout } = useAuth()

  const breadcrumbs = buildBreadcrumb(location.pathname)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDropdownOpen(false)
    }
    document.addEventListener('mousedown', handler)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', handler)
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'AD'

  return (
    <div className="min-h-screen bg-slate-50">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-indigo-800 focus:shadow-elevated"
      >
        Skip to content
      </a>
      <Sidebar items={sidebarItems} dark mobileOpen={mobileOpen} onMobileClose={() => setMobileOpen(false)} />

      <div className="lg:pl-64 flex flex-col min-h-screen">
        {/* Header */}
        <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b border-slate-200 bg-white px-4 sm:px-6">
          <button
            className="lg:hidden p-2 rounded-md text-slate-700 hover:bg-slate-100 transition-colors"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
          >
            <Menu size={22} />
          </button>

          {/* Title / breadcrumb */}
          <nav aria-label="Breadcrumb" className="hidden flex-1 items-center gap-1.5 text-sm text-slate-600 sm:flex">
            <span className="font-display mr-2 text-base font-bold text-slate-950">Admin</span>
            {breadcrumbs.slice(1).map((crumb, idx, arr) => (
              <span key={idx} className="flex items-center gap-1.5">
                <span aria-hidden="true" className="text-slate-400">/</span>
                <span
                  aria-current={idx === arr.length - 1 ? 'page' : undefined}
                  className={idx === arr.length - 1 ? 'font-semibold text-slate-900' : ''}
                >
                  {crumb}
                </span>
              </span>
            ))}
          </nav>

          <div className="flex items-center gap-3 ml-auto">
            <button aria-label="Notifications" className="p-2 rounded-md text-slate-700 hover:bg-slate-100 transition-colors">
              <Bell size={20} aria-hidden="true" />
            </button>

            <div ref={dropdownRef} className="relative">
              <button
                className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-slate-100 transition-colors"
                onClick={() => setDropdownOpen((o) => !o)}
                aria-haspopup="menu"
                aria-expanded={dropdownOpen}
                aria-label="Account menu"
              >
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-indigo-700 text-white text-xs font-semibold">
                  {initials}
                </span>
                <span className="hidden sm:block text-sm font-semibold text-slate-900 max-w-[120px] truncate">
                  {user?.name ?? 'Admin'}
                </span>
                <ChevronDown size={16} className="text-slate-600" aria-hidden="true" />
              </button>

              {dropdownOpen && (
                <div role="menu" className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-xl shadow-elevated py-1 z-50">
                  <div className="px-4 py-2 border-b border-slate-200">
                    <p className="text-xs text-slate-600">Signed in as</p>
                    <p className="text-sm font-medium text-slate-800 truncate">
                      {user?.email ?? ''}
                    </p>
                  </div>
                  <Link
                    to="/admin/settings"
                    role="menuitem"
                    className="flex min-h-11 items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <User size={16} />
                    Settings
                  </Link>
                  <hr className="my-1 border-slate-100" />
                  <button
                    role="menuitem"
                    className="flex w-full items-center gap-2 px-4 py-2 text-sm text-danger-700 hover:bg-danger-50"
                    onClick={() => { setDropdownOpen(false); logout() }}
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 focus:outline-none">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
