import { useState, useRef, useEffect } from 'react'
import { Outlet, useLocation, Link } from 'react-router-dom'
import {
  Home,
  Calendar,
  FileText,
  MessageSquare,
  User,
  Menu,
  Bell,
  ChevronDown,
  LogOut,
} from 'lucide-react'
import Sidebar from '@/components/common/Sidebar'
import { useAuth } from '@/context/AuthContext'

const sidebarItems = [
  { label: 'Dashboard', href: '/dashboard', icon: Home },
  { label: 'Bookings', href: '/dashboard/bookings', icon: Calendar },
  { label: 'Documents', href: '/dashboard/documents', icon: FileText },
  { label: 'Messages', href: '/dashboard/messages', icon: MessageSquare },
  { label: 'Profile', href: '/dashboard/profile', icon: User },
]

function buildBreadcrumb(pathname: string): string[] {
  const segments = pathname.split('/').filter(Boolean)
  return segments.map((seg) => seg.charAt(0).toUpperCase() + seg.slice(1))
}

export default function UserLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const location = useLocation()
  const { user, logout } = useAuth()

  const breadcrumbs = buildBreadcrumb(location.pathname)

  // Close dropdown on outside click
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
        .map((n: string) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'U'

  return (
    <div className="min-h-screen bg-slate-50">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-indigo-800 focus:shadow-elevated"
      >
        Skip to main content
      </a>
      {/* Sidebar */}
      <Sidebar
        items={sidebarItems}
        title="GlobeAdmit"
        dark
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      {/* Main area — offset for desktop sidebar */}
      <div className="lg:pl-64 flex flex-col min-h-screen min-w-0">
        {/* Top header */}
        <header className="sticky top-0 z-10 bg-white border-b border-slate-200 h-16 flex items-center gap-4 px-4 sm:px-6">
          {/* Hamburger (mobile) */}
          <button
            className="lg:hidden flex items-center justify-center rounded-md p-2 text-slate-700 hover:bg-slate-100 hover:text-slate-950 transition-colors"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            aria-expanded={mobileOpen}
          >
            <Menu size={22} aria-hidden="true" />
          </button>

          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="flex-1 hidden sm:flex items-center gap-1.5 text-sm text-slate-700">
            {breadcrumbs.map((crumb, idx) => (
              <span key={idx} className="flex items-center gap-1.5">
                {idx > 0 && <span className="text-slate-400" aria-hidden="true">/</span>}
                <span
                  aria-current={idx === breadcrumbs.length - 1 ? 'page' : undefined}
                  className={idx === breadcrumbs.length - 1 ? 'font-semibold text-slate-950' : ''}
                >
                  {crumb}
                </span>
              </span>
            ))}
          </nav>

          <div className="flex items-center gap-3 ml-auto">
            {/* Notification bell */}
            <Link
              to="/dashboard/messages"
              className="relative flex h-11 w-11 items-center justify-center rounded-md text-slate-700 hover:bg-slate-100 hover:text-slate-950 transition-colors"
              aria-label="Messages"
            >
              <Bell size={20} aria-hidden="true" />
            </Link>

            {/* User dropdown */}
            <div ref={dropdownRef} className="relative">
              <button
                className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-slate-100 transition-colors"
                onClick={() => setDropdownOpen((o) => !o)}
                aria-haspopup="menu"
                aria-expanded={dropdownOpen}
                aria-label="Account menu"
              >
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-indigo-700 text-white text-xs font-semibold" aria-hidden="true">
                  {initials}
                </span>
                <span className="hidden sm:block text-sm font-semibold text-slate-800 max-w-[120px] truncate">
                  {user?.name ?? 'User'}
                </span>
                <ChevronDown size={16} className="text-slate-600" aria-hidden="true" />
              </button>

              {dropdownOpen && (
                <div role="menu" className="absolute right-0 mt-2 w-48 bg-white border border-slate-200 rounded-xl shadow-elevated py-1 z-50">
                  <Link
                    to="/dashboard/profile"
                    role="menuitem"
                    className="flex min-h-11 items-center gap-2 px-4 py-2 text-sm text-slate-800 hover:bg-slate-50"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <User size={16} />
                    Profile
                  </Link>
                  <hr className="my-1 border-slate-200" />
                  <button
                    role="menuitem"
                    className="flex min-h-11 w-full items-center gap-2 px-4 py-2 text-sm font-medium text-danger-700 hover:bg-danger-50"
                    onClick={() => { setDropdownOpen(false); logout() }}
                  >
                    <LogOut size={16} />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main id="main-content" tabIndex={-1} className="flex-1 p-4 sm:p-6 lg:p-8 focus:outline-none">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
