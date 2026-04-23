import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { EmptyState } from '../components/ui/EmptyState'
import { formatCurrency } from '../lib/format'
import { useCartStore } from '../store/cartStore'

export default function Cart() {
  const navigate = useNavigate()
  const { items, setQuantity, remove, clear, subtotal } = useCartStore((s) => ({
    items: s.items,
    setQuantity: s.setQuantity,
    remove: s.remove,
    clear: s.clear,
    subtotal: s.subtotal,
  }))

  if (items.length === 0) {
    return (
      <EmptyState
        title="Your cart is empty"
        description="Browse products and add items to checkout securely."
        actionLabel="Go to products"
        onAction={() => navigate('/products')}
      />
    )
  }

  const sub = subtotal()

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="text-lg font-semibold">Cart</div>
              <div className="mt-1 text-sm text-subtle">Review your items before checkout.</div>
            </div>
            <div className="flex gap-2">
              <Link to="/products">
                <Button variant="secondary">Continue shopping</Button>
              </Link>
              <Button
                variant="ghost"
                onClick={() => {
                  clear()
                  toast.success('Cart cleared')
                }}
              >
                Clear
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardBody>
          <div className="overflow-hidden rounded-2xl border">
            <table className="w-full text-sm">
              <thead className="bg-muted">
                <tr className="text-left text-subtle">
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">Price</th>
                  <th className="px-4 py-3 font-medium">Qty</th>
                  <th className="px-4 py-3 font-medium">Total</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {items.map((i) => (
                  <tr key={i.product.id} className="border-t">
                    <td className="px-4 py-3">
                      <div className="font-medium">{i.product.name}</div>
                      <div className="text-xs text-subtle line-clamp-1">{i.product.description || '—'}</div>
                    </td>
                    <td className="px-4 py-3 text-subtle">{formatCurrency(Number(i.product.price))}</td>
                    <td className="px-4 py-3">
                      <Input
                        type="number"
                        min={1}
                        value={i.quantity}
                        onChange={(e) => setQuantity(i.product.id, Number(e.target.value || 1))}
                      />
                    </td>
                    <td className="px-4 py-3 font-semibold">{formatCurrency(Number(i.product.price) * i.quantity)}</td>
                    <td className="px-4 py-3 text-right">
                      <Button variant="ghost" onClick={() => remove(i.product.id)}>
                        Remove
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 flex flex-col items-end gap-3">
            <div className="flex items-center justify-between gap-6 rounded-2xl border bg-muted px-5 py-4">
              <div className="text-sm text-subtle">Subtotal</div>
              <div className="text-lg font-semibold">{formatCurrency(sub)}</div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <div className="text-xs text-subtle">Security: checkout fields are validated and sent over HTTPS in production.</div>
              <Button onClick={() => navigate('/checkout')}>Proceed to checkout</Button>
            </div>
          </div>
        </CardBody>
      </Card>
    </div>
  )
}
