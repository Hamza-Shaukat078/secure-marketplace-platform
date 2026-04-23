import React from 'react'
import toast from 'react-hot-toast'
import { Link, useParams } from 'react-router-dom'
import { productsAPI, type Product } from '../lib/api'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Skeleton } from '../components/ui/Skeleton'
import { formatCurrency } from '../lib/format'
import { useCartStore } from '../store/cartStore'

export default function ProductDetails() {
  const { id } = useParams<{ id: string }>()
  const [loading, setLoading] = React.useState(true)
  const [product, setProduct] = React.useState<Product | null>(null)
  const [qty, setQty] = React.useState(1)
  const addToCart = useCartStore((s) => s.add)

  React.useEffect(() => {
    let mounted = true

    async function load() {
      if (!id) return
      setLoading(true)
      try {
        const res = await productsAPI.getById(id)
        if (!mounted) return
        setProduct(res.data.data.product)
      } catch (e: any) {
        toast.error(e?.response?.data?.error || 'Failed to load product')
      } finally {
        if (mounted) setLoading(false)
      }
    }

    load()
    return () => {
      mounted = false
    }
  }, [id])

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-lg font-semibold">Product details</div>
              <div className="mt-1 text-sm text-subtle">Review details and add to cart.</div>
            </div>
            <Link to="/products">
              <Button variant="secondary">Back</Button>
            </Link>
          </div>
        </CardHeader>
        <CardBody>
          {loading ? (
            <div className="grid gap-4 md:grid-cols-2">
              <Skeleton className="h-64 w-full" />
              <div>
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="mt-3 h-4 w-full" />
                <Skeleton className="mt-2 h-4 w-5/6" />
                <Skeleton className="mt-6 h-10 w-40" />
              </div>
            </div>
          ) : !product ? (
            <div className="rounded-2xl border bg-muted p-5 text-sm text-subtle">Product not found.</div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border bg-muted p-6">
                <div className="text-sm text-subtle">Preview</div>
                <div className="mt-3 grid h-44 place-items-center rounded-2xl border bg-panel">
                  <div className="text-xs text-subtle">No image provided</div>
                </div>
                <div className="mt-4 text-xs text-subtle">Seller: {product.seller_id}</div>
              </div>

              <div>
                <div className="text-2xl font-semibold tracking-tight">{product.name}</div>
                <div className="mt-2 text-sm text-subtle">{product.description || '—'}</div>

                <div className="mt-5 flex items-center justify-between gap-3">
                  <div className="text-xl font-semibold">{formatCurrency(Number(product.price))}</div>
                  <div className="rounded-full border bg-muted px-3 py-1 text-xs text-subtle">
                    {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                  </div>
                </div>

                <div className="mt-5 flex items-end gap-2">
                  <div className="flex-1">
                    <label className="label" htmlFor="qty">
                      Quantity
                    </label>
                    <Input
                      id="qty"
                      type="number"
                      min={1}
                      value={qty}
                      onChange={(e) => setQty(Math.max(1, Number(e.target.value || 1)))}
                    />
                  </div>
                  <Button
                    disabled={product.stock <= 0}
                    onClick={() => {
                      addToCart(product, qty)
                      toast.success('Added to cart')
                    }}
                  >
                    Add to cart
                  </Button>
                </div>

                <div className="mt-4 rounded-2xl border bg-muted p-4 text-sm text-subtle">
                  Security: checkout is processed server-side, and sensitive payment fields are encrypted.
                </div>
              </div>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  )
}
