import React, { useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'
import logo from '@/assets/logo.png'

interface SidebarItem {
  label: string
  href: string
  icon: React.ElementType
  badge?: number
}

interface SidebarProps {
  items: SidebarItem[]
  title?: string
  collapsed?: boolean
  mobileOpen?: boolean
  onMobileClose?: () => void
  dark?: boolean
}

export default function Sidebar({
  items,
  collapsed = false,
  mobileOpen = false,
  onMobileClose,
  dark = false,
}: SidebarProps) {
  const location = useLocation()
  const overlayRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileOpen) onMobileClose?.()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [mobileOpen, onMobileClose])

  const isActive = (href: string) => {
    if (href === location.pathname) return true
    if (href !== '/' && location.pathname.startsWith(href + '/')) return true
    return false
  }

  const sidebarContent = (
    <div className={cn('flex flex-col h-full', dark ? 'bg-slate-900' : 'bg-white border-r border-slate-100')}>

      {/* Brand */}
      <div className={cn(
        'flex items-center justify-between px-4 h-16 flex-shrink-0',
        dark ? 'border-b border-slate-800' : 'border-b border-slate-100'
      )}>
        {!collapsed && (
          <Link
            to="/"
            className={cn(
              'inline-flex items-center',
              dark && 'bg-white rounded-lg px-2.5 py-1 shadow-sm'
            )}
          >
            <img src={logo} alt="GlobeAdmit" className="h-7 w-auto" />
          </Link>
        )}
        <button
          className={cn(
            'lg:hidden p-1.5 rounded-lg transition-colors',
            dark
              ? 'text-slate-400 hover:text-white hover:bg-slate-800'
              : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100'
          )}
          onClick={onMobileClose}
          aria-label="Close sidebar"
        >
          <X size={18} />
        </button>
      </div>

      {/* Nav items */}
      <nav className="flex-1 overflow-y-auto py-4 px-3">
        <ul className="space-y-0.5">
          {items.map((item) => {
            const Icon = item.icon
            const active = isActive(item.href)
            return (
              <li key={item.href}>
                <Link
                  to={item.href}
                  onClick={onMobileClose}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
                    active
                      ? dark
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'bg-indigo-50 text-indigo-700'
                      : dark
                        ? 'text-slate-400 hover:text-white hover:bg-slate-800'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  )}
                >
                  <Icon size={18} className="flex-shrink-0" />
                  {!collapsed && (
                    <>
                      <span className="flex-1 truncate">{item.label}</span>
                      {item.badge !== undefined && item.badge > 0 && (
                        <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-xs font-bold rounded-full bg-indigo-600 text-white">
                          {item.badge > 99 ? '99+' : item.badge}
                        </span>
                      )}
                    </>
                  )}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* Footer */}
      {!collapsed && (
        <div className={cn('px-4 py-3 border-t', dark ? 'border-slate-800' : 'border-slate-100')}>
          <p className={cn('text-xs', dark ? 'text-slate-600' : 'text-slate-400')}>© 2024 GlobeAdmit</p>
        </div>
      )}
    </div>
  )

  return (
    <>
      {mobileOpen && (
        <div
          ref={overlayRef}
          className="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={onMobileClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 w-64 transform transition-transform duration-300 ease-in-out lg:hidden shadow-2xl',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {sidebarContent}
      </aside>

      <aside
        className={cn(
          'hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 lg:z-20 transition-all duration-300',
          collapsed ? 'lg:w-16' : 'lg:w-64'
        )}
      >
        {sidebarContent}
      </aside>
    </>
  )
}
