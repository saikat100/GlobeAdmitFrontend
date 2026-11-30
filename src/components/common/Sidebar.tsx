import React, { useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Wordmark } from '@/components/brand/Wordmark'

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
    if (href === '/' || !location.pathname.startsWith(href + '/')) return false
    // A longer sibling route that also matches wins, so the section root is not lit alongside its child.
    return !items.some((i) => i.href.length > href.length && (i.href === location.pathname || location.pathname.startsWith(i.href + '/')))
  }

  const sidebarContent = (
    <div className={cn('flex flex-col h-full', dark ? 'bg-indigo-950' : 'bg-white border-r border-slate-200')}>

      {/* Brand */}
      <div className={cn(
        'flex items-center justify-between px-4 h-16 flex-shrink-0',
        dark ? 'border-b border-indigo-800' : 'border-b border-slate-200'
      )}>
        {!collapsed && (
          <Link
            to="/"
            aria-label="GlobeAdmit home"
            className="inline-flex items-center on-ground"
          >
            <Wordmark tone={dark ? 'light' : 'dark'} size="sm" />
          </Link>
        )}
        <button
          className={cn(
            'lg:hidden flex items-center justify-center rounded-lg p-2 transition-colors',
            dark
              ? 'text-indigo-200 hover:text-white hover:bg-indigo-800'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          )}
          onClick={onMobileClose}
          aria-label="Close sidebar"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      {/* Nav items */}
      <nav aria-label="Account" className="flex-1 overflow-y-auto py-4 px-3">
        <ul className="space-y-0.5">
          {items.map((item) => {
            const Icon = item.icon
            const active = isActive(item.href)
            return (
              <li key={item.href}>
                <Link
                  to={item.href}
                  onClick={onMobileClose}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex min-h-11 items-center gap-3 px-3 py-2.5 text-sm font-semibold transition-colors duration-150 on-ground',
                    active
                      ? dark
                        ? 'nav-notch bg-white text-indigo-900'
                        : 'nav-notch bg-indigo-700 text-white'
                      : dark
                        ? 'rounded-lg text-indigo-200 hover:text-white hover:bg-indigo-800'
                        : 'rounded-lg text-slate-700 hover:text-indigo-800 hover:bg-indigo-50'
                  )}
                >
                  <Icon size={18} className="flex-shrink-0" aria-hidden="true" />
                  {!collapsed && (
                    <>
                      <span className="flex-1 truncate">{item.label}</span>
                      {item.badge !== undefined && item.badge > 0 && (
                        <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-xs font-bold rounded-md bg-white text-indigo-900 ring-1 ring-indigo-200">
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
        <div className={cn('px-4 py-3 border-t', dark ? 'border-indigo-800' : 'border-slate-200')}>
          <p className={cn('text-xs', dark ? 'text-indigo-200' : 'text-slate-600')}>GlobeAdmit</p>
        </div>
      )}
    </div>
  )

  return (
    <>
      {mobileOpen && (
        <div
          ref={overlayRef}
          className="fixed inset-0 z-30 bg-slate-950/50 lg:hidden"
          onClick={onMobileClose}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Menu"
        aria-hidden={!mobileOpen}
        inert={!mobileOpen}
        className={cn(
          'fixed inset-y-0 left-0 z-40 w-64 transform transition-transform duration-300 ease-out motion-reduce:transition-none lg:hidden',
          mobileOpen && 'shadow-modal',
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
