import React from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Button } from '../ui/Button'
import { useAuthStore } from '../../store/authStore'
import { useTheme } from '../../theme/ThemeProvider'
import { cn } from '../../lib/cn'

type Props = {
  onToggleSidebar: () => void
  onOpenMobileSidebar: () => void
  sidebarCollapsed: boolean
}

export function Topbar({ onToggleSidebar, onOpenMobileSidebar, sidebarCollapsed }: Props) {
  const navigate = useNavigate()
  const { toggle, resolved } = useTheme()
  const { user, isAuthenticated, logout } = useAuthStore((s) => ({
    user: s.user,
    isAuthenticated: s.isAuthenticated,
    logout: s.logout,
  }))

  const onLogout = async () => {
    await logout()
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-40 border-b bg-panel/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4">
        <button
          aria-label="Open navigation"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border bg-panel text-subtle hover:bg-muted md:hidden"
          onClick={onOpenMobileSidebar}
          type="button"
        >
          <span className="h-2 w-2 rounded-full bg-primary" />
        </button>

        <button
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="hidden h-10 w-10 items-center justify-center rounded-xl border bg-panel text-subtle hover:bg-muted md:inline-flex"
          onClick={onToggleSidebar}
          type="button"
        >
          <span className={cn('h-2 w-2 rounded-full', sidebarCollapsed ? 'bg-accent' : 'bg-primary')} />
        </button>

        <Link to="/" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-2xl bg-primary text-primary-fg font-semibold">M</span>
          <span className="hidden text-sm font-semibold md:block">Marketplace</span>
        </Link>

        <div className="ml-2 hidden items-center gap-2 md:flex">
          <NavLink
            to="/products"
            className={({ isActive }) =>
              cn(
                'rounded-xl px-3 py-2 text-sm',
                isActive ? 'bg-muted text-fg' : 'text-subtle hover:bg-muted',
              )
            }
          >
            Products
          </NavLink>
          {isAuthenticated ? (
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                cn(
                  'rounded-xl px-3 py-2 text-sm',
                  isActive ? 'bg-muted text-fg' : 'text-subtle hover:bg-muted',
                )
              }
            >
              Dashboard
            </NavLink>
          ) : null}
        </div>

        <div className="ml-auto flex items-center gap-2">
          <button
            aria-label="Toggle theme"
            className="inline-flex h-10 items-center gap-2 rounded-xl border bg-panel px-3 text-sm text-subtle hover:bg-muted"
            onClick={toggle}
            type="button"
          >
            <span className="h-2 w-2 rounded-full bg-accent" />
            <span className="hidden sm:block">{resolved === 'dark' ? 'Dark' : 'Light'}</span>
          </button>

          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <div className="hidden rounded-xl border bg-panel px-3 py-2 text-sm text-subtle sm:block">
                <span className="text-fg font-medium">{user?.email}</span>
                <span className="mx-2 text-subtle/60">•</span>
                <span className="rounded-full border px-2 py-0.5 text-xs">{user?.role}</span>
              </div>
              <Button variant="secondary" onClick={onLogout}>
                Logout
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Button variant="ghost" onClick={() => navigate('/login')}>
                Login
              </Button>
              <Button onClick={() => navigate('/register')}>Create account</Button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
