import { useState, useRef, useEffect } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  Bell,
  Menu,
  X,
  ChevronDown,
  LayoutDashboard,
  User,
  LogOut,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { cn } from '@/lib/utils'
import { Wordmark } from '@/components/brand/Wordmark'
import { SafeImage } from '@/components/brand/Placeholders'

const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'Services', href: '/services' },
  { label: 'Agencies', href: '/agencies' },
  { label: 'Blog', href: '/blog' },
]

function getDashboardPath(role: string) {
  if (role === 'ADMIN') return '/admin'
  if (role === 'AGENCY') return '/agency'
  return '/dashboard'
}

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = () => {
    logout()
    setDropdownOpen(false)
    navigate('/')
  }

  const getInitials = (name: string) =>
    name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-indigo-700 text-white border-b border-indigo-800 on-ground">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-[68px]">

          {/* Logo */}
          <Link to="/" aria-label="GlobeAdmit home" className="flex items-center flex-shrink-0">
            <Wordmark tone="light" size="md" />
          </Link>

          {/* Desktop nav links */}
          <nav aria-label="Main" className="hidden md:flex items-center gap-0.5">
            {navLinks.map((link) => (
              <NavLink
                key={link.href}
                to={link.href}
                end={link.href === '/'}
                className={({ isActive }) =>
                  cn(
                    'inline-flex min-h-11 items-center px-4 rounded-lg text-sm font-semibold transition-colors duration-150',
                    isActive
                      ? 'bg-white text-indigo-800'
                      : 'text-indigo-100 hover:text-white hover:bg-indigo-600'
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2.5">
            {isAuthenticated && user ? (
              <>
                {/* Notification bell */}
                <button
                  type="button"
                  className="relative flex h-11 w-11 items-center justify-center rounded-lg text-indigo-100 transition-colors hover:bg-indigo-600 hover:text-white"
                  aria-label={(user.unreadNotifications ?? 0) > 0 ? `Notifications, ${user.unreadNotifications} unread` : 'Notifications'}
                >
                  <Bell className="w-5 h-5" />
                  {(user.unreadNotifications ?? 0) > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 bg-purple-500 text-slate-950 text-[10px] rounded-full flex items-center justify-center font-bold leading-none">
                      {user.unreadNotifications! > 9 ? '9+' : user.unreadNotifications}
                    </span>
                  )}
                </button>

                {/* User avatar dropdown */}
                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setDropdownOpen((v) => !v)}
                    aria-expanded={dropdownOpen}
                    aria-haspopup="menu"
                    aria-label="Account menu"
                    className="flex min-h-11 items-center gap-2 rounded-lg px-2 py-1.5 transition-colors hover:bg-indigo-600"
                  >
                    <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-indigo-900 text-xs font-bold ring-2 ring-white/40">
                      <SafeImage src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full object-cover" fallback={<>{getInitials(user.name)}</>} />
                    </div>
                    <span className="hidden sm:block text-sm font-semibold text-white max-w-[120px] truncate">
                      {user.name}
                    </span>
                    <ChevronDown
                      className={cn(
                        'hidden sm:block w-4 h-4 text-indigo-200 transition-transform duration-200',
                        dropdownOpen && 'rotate-180'
                      )}
                    />
                  </button>

                  {dropdownOpen && (
                    <div role="menu" className="absolute right-0 mt-2 w-56 bg-white text-slate-900 rounded-xl shadow-elevated border border-slate-200 py-1.5 z-50 animate-scale-in">
                      <div className="px-4 py-3 border-b border-slate-200">
                        <p className="text-sm font-bold text-slate-900 truncate">{user.name}</p>
                        <p className="text-xs text-slate-600 truncate mt-0.5">{user.email}</p>
                      </div>
                      <div className="py-1">
                        <Link
                          to={getDashboardPath(user.role)}
                          onClick={() => setDropdownOpen(false)}
                          role="menuitem" className="flex min-h-11 items-center gap-2.5 px-4 text-sm text-slate-700 hover:bg-indigo-50 hover:text-indigo-800 transition-colors rounded-lg mx-1"
                        >
                          <LayoutDashboard className="w-4 h-4" />
                          Dashboard
                        </Link>
                        <Link
                          to={`${getDashboardPath(user.role)}/profile`}
                          onClick={() => setDropdownOpen(false)}
                          role="menuitem" className="flex min-h-11 items-center gap-2.5 px-4 text-sm text-slate-700 hover:bg-indigo-50 hover:text-indigo-800 transition-colors rounded-lg mx-1"
                        >
                          <User className="w-4 h-4" />
                          Profile
                        </Link>
                      </div>
                      <div className="border-t border-slate-200 pt-1">
                        <button
                          onClick={handleLogout}
                          role="menuitem"
                          className="flex min-h-11 items-center gap-2.5 w-full px-4 text-sm text-danger-700 hover:bg-danger-50 transition-colors rounded-lg mx-1 font-medium"
                          style={{ width: 'calc(100% - 8px)' }}
                        >
                          <LogOut className="w-4 h-4" />
                          Sign out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="hidden md:flex items-center gap-2.5">
                <Link
                  to="/login"
                  className="inline-flex min-h-11 items-center px-4 text-sm font-semibold text-white hover:bg-indigo-600 rounded-lg transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex min-h-11 items-center justify-center gap-1.5 px-5 text-sm font-bold text-slate-950 bg-purple-500 rounded-lg shadow-[0_6px_14px_-4px_rgb(5_14_64/0.5)] hover:bg-purple-400 active:translate-y-px transition-colors duration-200"
                >
                  Get Started
                </Link>
              </div>
            )}

            {/* Mobile hamburger */}
            <button
              type="button"
              className="flex h-11 w-11 items-center justify-center rounded-lg text-white transition-colors hover:bg-indigo-600 md:hidden"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div id="mobile-menu" className="md:hidden border-t border-indigo-600 bg-indigo-700 shadow-elevated">
          <nav aria-label="Mobile" className="px-4 py-3 space-y-0.5">
            {navLinks.map((link) => (
              <NavLink
                key={link.href}
                to={link.href}
                end={link.href === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-11 items-center px-4 rounded-lg text-sm font-semibold transition-colors',
                    isActive
                      ? 'bg-white text-indigo-800'
                      : 'text-indigo-100 hover:text-white hover:bg-indigo-600'
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          {!isAuthenticated && (
            <div className="px-4 py-3 border-t border-indigo-600 flex flex-col gap-2">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="block w-full text-center px-4 py-3 text-sm font-semibold text-white border-2 border-white/60 rounded-lg hover:bg-indigo-600 transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="block w-full text-center px-4 py-3 text-sm font-bold text-slate-950 bg-purple-500 rounded-lg hover:bg-purple-400 transition-colors"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  )
}
