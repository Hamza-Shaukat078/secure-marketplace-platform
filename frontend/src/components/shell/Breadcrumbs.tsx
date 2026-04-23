import React from 'react'
import { Link, useLocation } from 'react-router-dom'

const LABELS: Record<string, string> = {
  '': 'Home',
  products: 'Products',
  cart: 'Cart',
  orders: 'Orders',
  dashboard: 'Dashboard',
  checkout: 'Checkout',
  login: 'Login',
  register: 'Register',
}

export function Breadcrumbs() {
  const location = useLocation()
  const segments = location.pathname.split('/').filter(Boolean)

  const crumbs = segments.map((seg, idx) => {
    const to = '/' + segments.slice(0, idx + 1).join('/')
    const label = LABELS[seg] ?? seg
    return { label, to }
  })

  return (
    <nav aria-label="Breadcrumb" className="text-sm text-subtle">
      <ol className="flex items-center gap-2">
        <li>
          <Link className="hover:opacity-90" to="/">
            Home
          </Link>
        </li>
        {crumbs.map((c) => (
          <li key={c.to} className="flex items-center gap-2">
            <span className="text-subtle/60">/</span>
            <Link className="hover:opacity-90" to={c.to}>
              {c.label}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  )
}
