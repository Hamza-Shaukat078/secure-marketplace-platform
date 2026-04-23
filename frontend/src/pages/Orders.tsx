import React from 'react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Skeleton } from '../components/ui/Skeleton'
import { EmptyState } from '../components/ui/EmptyState'
import { formatCurrency } from '../lib/format'
import { ordersAPI, paymentsAPI, type Order } from '../lib/api'
import { useAuthStore } from '../store/authStore'

type PaymentState = 'PAID' | 'UNPAID' | 'UNKNOWN'

export default function Orders() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const role = user?.role

  const [loading, setLoading] = React.useState(true)
  const [orders, setOrders] = React.useState<Order[]>([])
  const [payments, setPayments] = React.useState<Record<string, PaymentState>>({})

  const loadPayments = React.useCallback(async (list: Order[]) => {
    const next: Record<string, PaymentState> = {}

    await Promise.all(
      list.map(async (o) => {
        try {
          await paymentsAPI.getByOrderId(o.id)
          next[o.id] = 'PAID'
        } catch (e: any) {
          if (e?.response?.status === 404) {
            next[o.id] = 'UNPAID'
            return
          }
          next[o.id] = 'UNKNOWN'
        }
      }),
    )

    setPayments(next)
  }, [])

  const refresh = React.useCallback(async () => {
    setLoading(true)
    try {
      const res = role === 'ADMIN' ? await ordersAPI.getAll() : await ordersAPI.getMyOrders()
      const list = res.data.data.orders
      setOrders(list)
      await loadPayments(list)
    } catch (e: any) {
      toast.error(e?.response?.data?.error || 'Failed to load orders')
    } finally {
      setLoading(false)
    }
  }, [role, loadPayments])

  React.useEffect(() => {
    refresh()
  }, [refresh])

  if (!loading && orders.length === 0) {
    return (
      <EmptyState
        title="No orders yet"
        description="Create an order from your cart, then come back to track payment status."
        actionLabel="Browse products"
        onAction={() => navigate('/products')}
      />
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="text-lg font-semibold">Orders</div>
            <div className="mt-1 text-sm text-subtle">
              {role === 'ADMIN' ? 'Admin view: all orders.' : 'Your order history and payment status.'}
            </div>
          </div>
          <Button variant="secondary" onClick={refresh} disabled={loading}>
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardBody>
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="rounded-2xl border bg-panel p-4">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="mt-2 h-4 w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border">
            <table className="w-full text-sm">
              <thead className="bg-muted">
                <tr className="text-left text-subtle">
                  <th className="px-4 py-3 font-medium">Order</th>
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">Qty</th>
                  <th className="px-4 py-3 font-medium">Total</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Payment</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id} className="border-t">
                    <td className="px-4 py-3">
                      <div className="font-medium">{o.id}</div>
                      <div className="text-xs text-subtle">{o.created_at ? new Date(o.created_at).toLocaleString() : '—'}</div>
                    </td>
                    <td className="px-4 py-3 text-subtle">{o.product_id}</td>
                    <td className="px-4 py-3">{o.quantity}</td>
                    <td className="px-4 py-3 font-semibold">{formatCurrency(Number(o.total_amount))}</td>
                    <td className="px-4 py-3">
                      <Badge variant={o.status === 'COMPLETED' ? 'success' : 'neutral'}>{o.status}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <PaymentBadge value={payments[o.id] ?? 'UNKNOWN'} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-4 rounded-2xl border bg-muted p-4 text-xs text-subtle">
          Note: In this demo, payment processing does not automatically update order status.
        </div>
      </CardBody>
    </Card>
  )
}

function PaymentBadge({ value }: { value: PaymentState }) {
  if (value === 'PAID') return <Badge variant="success">PAID</Badge>
  if (value === 'UNPAID') return <Badge variant="warning">UNPAID</Badge>
  return <Badge>UNKNOWN</Badge>
}
