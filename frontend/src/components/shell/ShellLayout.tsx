import React from 'react'
import { Outlet } from 'react-router-dom'
import { Topbar } from './Topbar'
import { Sidebar } from './Sidebar'
import { Breadcrumbs } from './Breadcrumbs'

const SIDEBAR_KEY = 'marketplace.sidebarCollapsed'

export function ShellLayout() {
  const [collapsed, setCollapsed] = React.useState(() => {
    const stored = localStorage.getItem(SIDEBAR_KEY)
    return stored === 'true'
  })
  const [mobileOpen, setMobileOpen] = React.useState(false)

  const toggleCollapsed = () => {
    setCollapsed((v) => {
      const next = !v
      localStorage.setItem(SIDEBAR_KEY, String(next))
      return next
    })
  }

  return (
    <div className="min-h-screen bg-bg">
      <Topbar
        onToggleSidebar={toggleCollapsed}
        onOpenMobileSidebar={() => setMobileOpen(true)}
        sidebarCollapsed={collapsed}
      />

      <div className="mx-auto grid max-w-7xl grid-cols-1 md:grid-cols-[auto,1fr]">
        <div className="hidden md:block">
          <Sidebar collapsed={collapsed} />
        </div>

        {/* Mobile overlay */}
        {mobileOpen ? (
          <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true">
            <button
              className="absolute inset-0 bg-black/40"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation"
              type="button"
            />
            <div className="absolute left-0 top-0 h-full">
              <Sidebar
                collapsed={false}
                onNavigate={() => setMobileOpen(false)}
              />
            </div>
          </div>
        ) : null}

        <main className="min-w-0 px-4 py-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <Breadcrumbs />
          </div>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
