import { useState, useRef, useEffect } from 'react'
import { Outlet, useLocation, Link } from 'react-router-dom'
import {
  LayoutDashboard,
  Briefcase,
  Calendar,
  Users,
  Star,
  Settings,
  Menu,
  ChevronDown,
  LogOut,
  User,
} from 'lucide-react'
import Sidebar from '@/components/common/Sidebar'
import { useAuth } from '@/context/AuthContext'

const sidebarItems = [
  { label: 'Dashboard', href: '/agency', icon: LayoutDashboard },
  { label: 'Services', href: '/agency/services', icon: Briefcase },
  { label: 'Bookings', href: '/agency/bookings', icon: Calendar },
  { label: 'Students', href: '/agency/clients', icon: Users },
  { label: 'Reviews', href: '/agency/reviews', icon: Star },
  { label: 'Profile', href: '/agency/profile', icon: Settings },
]

function buildBreadcrumb(pathname: string): { label: string; href: string }[] {
  const segments = pathname.split('/').filter(Boolean)
  return segments.map((seg, i) => ({
    label: /^\d+$/.test(seg) ? 'Details' : seg.charAt(0).toUpperCase() + seg.slice(1),
    href: '/' + segments.slice(0, i + 1).join('/'),
  }))
}

export default function AgencyLayout() {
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
      if (e.key === 'Escape') {
        setDropdownOpen(false)
        setMobileOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', handler)
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  // Close the drawer after navigating
  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'AG'

  return (
    <div className="min-h-screen bg-slate-50">
      <a
        href="#agency-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2.5 focus:text-sm focus:font-bold focus:text-indigo-800 focus:shadow-elevated"
      >
        Skip to main content
      </a>
      <Sidebar
        items={sidebarItems}
        title="Agency panel"
        dark
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      <div className="lg:pl-64 flex flex-col min-h-screen">
        {/* Header */}
        <header className="sticky top-0 z-10 flex h-16 items-center gap-3 border-b border-slate-200 bg-white px-4 sm:px-6">
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
            aria-expanded={mobileOpen}
          >
            <Menu size={22} aria-hidden="true" />
          </button>

          <nav aria-label="Breadcrumb" className="hidden flex-1 sm:block">
            <ol className="flex items-center gap-1.5 text-sm text-slate-600">
              {breadcrumbs.map((crumb, idx) => {
                const last = idx === breadcrumbs.length - 1
                return (
                  <li key={crumb.href} className="flex items-center gap-1.5">
                    {idx > 0 && <span aria-hidden="true" className="text-slate-400">/</span>}
                    {last ? (
                      <span aria-current="page" className="font-semibold text-slate-950">{crumb.label}</span>
                    ) : (
                      <Link to={crumb.href} className="hover:text-indigo-700 hover:underline underline-offset-4">
                        {crumb.label}
                      </Link>
                    )}
                  </li>
                )
              })}
            </ol>
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <div ref={dropdownRef} className="relative">
              <button
                type="button"
                className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-100"
                onClick={() => setDropdownOpen((o) => !o)}
                aria-haspopup="menu"
                aria-expanded={dropdownOpen}
                aria-label={`Account menu for ${user?.name ?? 'agency'}`}
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-indigo-700 text-xs font-bold text-white">
                  {initials}
                </span>
                <span className="hidden max-w-[140px] truncate text-sm font-semibold text-slate-800 sm:block">
                  {user?.name ?? 'Agency'}
                </span>
                <ChevronDown size={16} className="text-slate-600" aria-hidden="true" />
              </button>

              {dropdownOpen && (
                <div role="menu" className="absolute right-0 z-50 mt-2 w-48 rounded-xl border border-slate-200 bg-white py-1 shadow-elevated">
                  <Link
                    to="/agency/profile"
                    role="menuitem"
                    className="flex min-h-11 items-center gap-2 px-4 py-2 text-sm text-slate-800 hover:bg-slate-50"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <User size={16} aria-hidden="true" />
                    Profile
                  </Link>
                  <hr className="my-1 border-slate-200" />
                  <button
                    type="button"
                    role="menuitem"
                    className="flex w-full items-center gap-2 px-4 py-2 text-sm font-semibold text-danger-700 hover:bg-danger-50"
                    onClick={() => { setDropdownOpen(false); logout() }}
                  >
                    <LogOut size={16} aria-hidden="true" />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main id="agency-main" tabIndex={-1} className="min-w-0 flex-1 p-4 outline-none sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
