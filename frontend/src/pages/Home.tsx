import React from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'

export default function Home() {
  const { isAuthenticated, user } = useAuthStore((s) => ({
    isAuthenticated: s.isAuthenticated,
    user: s.user,
  }))

  const ctaHref = !isAuthenticated ? '/register' : user?.role === 'SELLER' ? '/dashboard' : '/products'
  const ctaLabel = !isAuthenticated ? 'Create your account' : user?.role === 'SELLER' ? 'Open seller dashboard' : 'Browse products'

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <Badge variant="success">Live</Badge>
                <span className="text-xs text-subtle">JWT + refresh tokens • RBAC • PostgreSQL</span>
              </div>
              <h1 className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl">Microservice Marketplace</h1>
              <p className="mt-2 text-sm text-subtle">
                A defense-ready SaaS demo: secure auth, role-based dashboards, orders + payments, and a premium UI.
              </p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Link to={ctaHref}>
                <Button>{ctaLabel}</Button>
              </Link>
              <Link to="/products">
                <Button variant="secondary">Explore catalog</Button>
              </Link>
            </div>
          </div>
        </CardHeader>
        <CardBody>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border bg-muted p-5">
              <div className="text-sm font-semibold">Security-first UX</div>
              <div className="mt-1 text-sm text-subtle">
                Clear cues for sessions, protected routes, and sensitive actions.
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge>JWT</Badge>
                <Badge>Refresh</Badge>
                <Badge>RBAC</Badge>
              </div>
            </div>

            <div className="rounded-2xl border bg-muted p-5">
              <div className="text-sm font-semibold">Multi-role flows</div>
              <div className="mt-1 text-sm text-subtle">Buyer checkout, seller listings, and admin visibility.</div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge variant="neutral">BUYER</Badge>
                <Badge variant="neutral">SELLER</Badge>
                <Badge variant="neutral">ADMIN</Badge>
              </div>
            </div>

            <div className="rounded-2xl border bg-muted p-5">
              <div className="text-sm font-semibold">Polished UI kit</div>
              <div className="mt-1 text-sm text-subtle">Cards, tables, skeleton loading, and dark mode.</div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge variant="success">A11y</Badge>
                <Badge variant="warning">Responsive</Badge>
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <RoleCard
              title="Buyer"
              description="Shop products, build your cart, place orders, and simulate payment securely."
              to={isAuthenticated ? '/products' : '/register'}
              cta={isAuthenticated ? 'Start shopping' : 'Sign up as buyer'}
            />
            <RoleCard
              title="Seller"
              description="Monitor orders and manage catalog (demo surface)."
              to={isAuthenticated ? '/dashboard' : '/register'}
              cta={isAuthenticated ? 'Open dashboard' : 'Sign up as seller'}
            />
            <RoleCard
              title="Admin"
              description="View system-wide orders and operational highlights (demo surface)."
              to={isAuthenticated ? '/dashboard' : '/register'}
              cta={isAuthenticated ? 'Open admin view' : 'Sign up as admin'}
            />
          </div>
        </CardBody>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="text-sm font-semibold">Security cue</div>
            <div className="mt-1 text-sm text-subtle">Payments are processed server-side and card data is encrypted.</div>
          </CardHeader>
          <CardBody>
            <div className="rounded-2xl border bg-muted p-4 text-sm text-subtle">
              We never store raw card numbers in the UI. Only last-4 is displayed, and the backend encrypts sensitive fields.
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <div className="text-sm font-semibold">Quick links</div>
            <div className="mt-1 text-sm text-subtle">Everything you need for a clean demo run.</div>
          </CardHeader>
          <CardBody>
            <div className="flex flex-wrap gap-2">
              <Link to="/products">
                <Button variant="secondary">Products</Button>
              </Link>
              <Link to="/orders">
                <Button variant="secondary">Orders</Button>
              </Link>
              <Link to="/cart">
                <Button variant="secondary">Cart</Button>
              </Link>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  )
}

function RoleCard({ title, description, to, cta }: { title: string; description: string; to: string; cta: string }) {
  return (
    <div className="rounded-2xl border bg-panel p-5">
      <div className="text-sm font-semibold">{title}</div>
      <div className="mt-1 text-sm text-subtle">{description}</div>
      <div className="mt-4">
        <Link to={to}>
          <Button variant="secondary">{cta}</Button>
        </Link>
      </div>
    </div>
  )
}
