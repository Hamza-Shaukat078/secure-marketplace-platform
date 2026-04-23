import React from 'react'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Skeleton } from '../components/ui/Skeleton'
import { formatCurrency } from '../lib/format'
import { ordersAPI, productsAPI, type Order, type Product } from '../lib/api'
import { useAuthStore } from '../store/authStore'
import { useCartStore } from '../store/cartStore'

export default function Dashboard() {
  const user = useAuthStore((s) => s.user)

  if (!user) return null

  if (user.role === 'ADMIN') return <AdminDashboard />
  if (user.role === 'SELLER') return <SellerDashboard sellerId={user.id} />
  return <BuyerDashboard />
}

function AdminDashboard() {
  const [loading, setLoading] = React.useState(true)
  const [orders, setOrders] = React.useState<Order[]>([])

  React.useEffect(() => {
    let mounted = true
    async function load() {
      setLoading(true)
      try {
        const res = await ordersAPI.getAll()
        if (!mounted) return
        setOrders(res.data.data.orders)
      } catch (e: any) {
        toast.error(e?.response?.data?.error || 'Failed to load admin metrics')
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => {
      mounted = false
    }
  }, [])

  const totalRevenue = orders.reduce((sum, o) => sum + Number(o.total_amount), 0)

  return (
    <div className="space-y-4">
      <Header title="Admin dashboard" subtitle="System-wide visibility across orders." />

      <div className="grid gap-4 md:grid-cols-3">
        <Metric title="Total orders" value={loading ? '—' : String(orders.length)} hint="All buyers" />
        <Metric title="Gross value" value={loading ? '—' : formatCurrency(totalRevenue)} hint="Sum of totals" />
        <Metric title="Security" value="RBAC" hint="ADMIN privileges" badge={<Badge variant="success">Active</Badge>} />
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold">Recent orders</div>
              <div className="mt-1 text-sm text-subtle">Latest activity from the order service.</div>
            </div>
            <Link to="/orders">
              <Button variant="secondary">Open orders</Button>
            </Link>
          </div>
        </CardHeader>
        <CardBody>
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="rounded-2xl border bg-panel p-4">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="mt-2 h-4 w-1/2" />
                </div>
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="rounded-2xl border bg-muted p-5 text-sm text-subtle">No orders yet.</div>
          ) : (
            <div className="overflow-hidden rounded-2xl border">
              <table className="w-full text-sm">
                <thead className="bg-muted">
                  <tr className="text-left text-subtle">
                    <th className="px-4 py-3 font-medium">Order</th>
                    <th className="px-4 py-3 font-medium">User</th>
                    <th className="px-4 py-3 font-medium">Total</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.slice(0, 8).map((o) => (
                    <tr key={o.id} className="border-t">
                      <td className="px-4 py-3 font-medium">{o.id}</td>
                      <td className="px-4 py-3 text-subtle">{o.user_id}</td>
                      <td className="px-4 py-3 font-semibold">{formatCurrency(Number(o.total_amount))}</td>
                      <td className="px-4 py-3">
                        <Badge>{o.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  )
}

function SellerDashboard({ sellerId }: { sellerId: string }) {
  const [loading, setLoading] = React.useState(true)
  const [products, setProducts] = React.useState<Product[]>([])

  React.useEffect(() => {
    let mounted = true
    async function load() {
      setLoading(true)
      try {
        const res = await productsAPI.getBySeller(sellerId)
        const list = res.data.data.products
        if (!mounted) return
        setProducts(list)
      } catch (e: any) {
        toast.error(e?.response?.data?.error || 'Failed to load seller metrics')
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => {
      mounted = false
    }
  }, [sellerId])

  const lowStock = products.filter((p) => p.stock <= 3)

  return (
    <div className="space-y-4">
      <Header title="Seller dashboard" subtitle="Catalog snapshot and operational cues." />

      <div className="grid gap-4 md:grid-cols-3">
        <Metric title="Products" value={loading ? '—' : String(products.length)} hint="Your catalog" />
        <Metric title="Low stock" value={loading ? '—' : String(lowStock.length)} hint="≤ 3 units" badge={lowStock.length ? <Badge variant="warning">Action</Badge> : <Badge variant="success">OK</Badge>} />
        <Metric title="Security" value="RBAC" hint="SELLER privileges" badge={<Badge variant="success">Active</Badge>} />
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold">Catalog</div>
              <div className="mt-1 text-sm text-subtle">Products tied to your seller ID.</div>
            </div>
            <Link to="/products">
              <Button variant="secondary">View marketplace</Button>
            </Link>
          </div>
        </CardHeader>
        <CardBody>
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="rounded-2xl border bg-panel p-4">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="mt-2 h-4 w-1/2" />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-2xl border bg-muted p-5 text-sm text-subtle">No seller products found.</div>
          ) : (
            <div className="space-y-3">
              {products.slice(0, 8).map((p) => (
                <div key={p.id} className="flex items-center justify-between gap-3 rounded-2xl border bg-panel p-4">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">{p.name}</div>
                    <div className="mt-1 text-xs text-subtle">{formatCurrency(Number(p.price))}</div>
                  </div>
                  <Badge variant={p.stock <= 3 ? 'warning' : 'neutral'}>{p.stock} in stock</Badge>
                </div>
              ))}
            </div>
          )}
        </CardBody>
      </Card>

      <div className="rounded-2xl border bg-muted p-4 text-xs text-subtle">
        Note: Order service is buyer-centric in this demo; seller order views are UI-only.
      </div>
    </div>
  )
}

function BuyerDashboard() {
  const [loading, setLoading] = React.useState(true)
  const [orders, setOrders] = React.useState<Order[]>([])

  const cartCount = useCartStore((s) => s.items.reduce((sum, i) => sum + i.quantity, 0))
  const cartSubtotal = useCartStore((s) => s.subtotal())

  React.useEffect(() => {
    let mounted = true
    async function load() {
      setLoading(true)
      try {
        const res = await ordersAPI.getMyOrders()
        if (!mounted) return
        setOrders(res.data.data.orders)
      } catch (e: any) {
        toast.error(e?.response?.data?.error || 'Failed to load orders')
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => {
      mounted = false
    }
  }, [])

  return (
    <div className="space-y-4">
      <Header title="Buyer dashboard" subtitle="Checkout-ready view with secure flows." />

      <div className="grid gap-4 md:grid-cols-3">
        <Metric title="Cart items" value={String(cartCount)} hint="Ready to checkout" />
        <Metric title="Cart subtotal" value={formatCurrency(cartSubtotal)} hint="Before payment" />
        <Metric title="Session" value="Protected" hint="JWT + refresh" badge={<Badge variant="success">OK</Badge>} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold">Quick actions</div>
                <div className="mt-1 text-sm text-subtle">Typical buyer journey.</div>
              </div>
            </div>
          </CardHeader>
          <CardBody>
            <div className="flex flex-wrap gap-2">
              <Link to="/products">
                <Button variant="secondary">Browse products</Button>
              </Link>
              <Link to="/cart">
                <Button>Open cart</Button>
              </Link>
              <Link to="/orders">
                <Button variant="secondary">Order history</Button>
              </Link>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <div className="text-sm font-semibold">Recent orders</div>
            <div className="mt-1 text-sm text-subtle">From your account.</div>
          </CardHeader>
          <CardBody>
            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="rounded-2xl border bg-panel p-4">
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="mt-2 h-4 w-1/2" />
                  </div>
                ))}
              </div>
            ) : orders.length === 0 ? (
              <div className="rounded-2xl border bg-muted p-5 text-sm text-subtle">No orders yet.</div>
            ) : (
              <div className="space-y-3">
                {orders.slice(0, 5).map((o) => (
                  <div key={o.id} className="flex items-center justify-between gap-3 rounded-2xl border bg-panel p-4">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium">{o.id}</div>
                      <div className="mt-1 text-xs text-subtle">Qty {o.quantity}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold">{formatCurrency(Number(o.total_amount))}</div>
                      <div className="mt-1 text-xs text-subtle">{o.status}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  )
}

function Header({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <Card>
      <CardBody>
        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="text-2xl font-semibold tracking-tight">{title}</div>
            <div className="mt-1 text-sm text-subtle">{subtitle}</div>
          </div>
          <div className="rounded-2xl border bg-muted px-4 py-3 text-xs text-subtle">
            Tip: Use the theme toggle in the top bar to demonstrate dark mode.
          </div>
        </div>
      </CardBody>
    </Card>
  )
}

function Metric({
  title,
  value,
  hint,
  badge,
}: {
  title: string
  value: string
  hint: string
  badge?: React.ReactNode
}) {
  return (
    <div className="rounded-2xl border bg-panel p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="text-sm font-medium text-subtle">{title}</div>
        {badge}
      </div>
      <div className="mt-2 text-2xl font-semibold tracking-tight">{value}</div>
      <div className="mt-1 text-xs text-subtle">{hint}</div>
    </div>
  )
}
