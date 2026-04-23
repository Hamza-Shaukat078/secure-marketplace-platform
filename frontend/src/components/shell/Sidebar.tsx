import React from 'react'
import { NavLink } from 'react-router-dom'
import { cn } from '../../lib/cn'
import { NAV_ITEMS, canAccess } from './nav'
import { useAuthStore } from '../../store/authStore'

type Props = {
  collapsed: boolean
  onNavigate?: () => void
}

export function Sidebar({ collapsed, onNavigate }: Props) {
  const user = useAuthStore((s) => s.user)
  const role = user?.role

  return (
    <aside
      className={cn(
        'h-full border-r bg-panel',
        collapsed ? 'w-[72px]' : 'w-[260px]',
      )}
    >
      <div className={cn('px-4 py-5 border-b', collapsed ? 'px-3' : 'px-4')}>
        <div className={cn('flex items-center gap-3', collapsed ? 'justify-center' : '')}>
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-primary text-primary-fg font-semibold">
            M
          </div>
          {!collapsed ? (
            <div className="min-w-0">
              <div className="text-sm font-semibold leading-5">Marketplace</div>
              <div className="text-xs text-subtle truncate">Microservices demo</div>
            </div>
          ) : null}
        </div>
      </div>

      <nav className={cn('p-2', collapsed ? 'px-2' : 'px-3')}>
        {NAV_ITEMS.filter((it) => canAccess(it, role)).map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition',
                collapsed ? 'justify-center' : '',
                isActive ? 'bg-muted text-fg' : 'text-subtle hover:bg-muted',
              )
            }
          >
            <span className={cn('h-2 w-2 rounded-full', item.to === '/dashboard' ? 'bg-accent' : 'bg-primary')} />
            {!collapsed ? <span className="truncate">{item.label}</span> : null}
          </NavLink>
        ))}
      </nav>

      <div className={cn('mt-auto px-4 py-4 border-t text-xs text-subtle', collapsed ? 'px-3 text-center' : '')}>
        {!collapsed ? (
          <div className="flex items-center justify-between gap-2">
            <span className="truncate">Signed in as</span>
            <span className="rounded-full border px-2 py-0.5">{role ?? 'guest'}</span>
          </div>
        ) : (
          <span>{role ? role : 'guest'}</span>
        )}
      </div>
    </aside>
  )
}
