import React from 'react'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import { productsAPI, type Product } from '../lib/api'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Skeleton } from '../components/ui/Skeleton'
import { formatCurrency } from '../lib/format'
import { useCartStore } from '../store/cartStore'
import { useAuthStore } from '../store/authStore'

export default function Products() {
  const [loading, setLoading] = React.useState(true)
  const [items, setItems] = React.useState<Product[]>([])
  const addToCart = useCartStore((s) => s.add)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)

  React.useEffect(() => {
    let mounted = true

    async function load() {
      setLoading(true)
      try {
        const res = await productsAPI.getAll()
        if (!mounted) return
        setItems(res.data.data.products)
      } catch (e: any) {
        toast.error(e?.response?.data?.error || 'Failed to load products')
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
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="text-lg font-semibold">Products</div>
              <div className="mt-1 text-sm text-subtle">Browse the catalog and add items to your cart.</div>
            </div>
            <div className="text-xs text-subtle">
              {isAuthenticated ? 'Signed in: checkout is enabled.' : 'Guest mode: sign in to checkout.'}
            </div>
          </div>
        </CardHeader>
        <CardBody>
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="rounded-2xl border bg-panel p-5">
                  <Skeleton className="h-32 w-full" />
                  <Skeleton className="mt-4 h-4 w-2/3" />
                  <Skeleton className="mt-2 h-4 w-1/2" />
                  <div className="mt-4 flex gap-2">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-24" />
                  </div>
                </div>
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-2xl border bg-muted p-5 text-sm text-subtle">No products found.</div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  onAdd={() => {
                    addToCart(p, 1)
                    toast.success('Added to cart')
                  }}
                />
              ))}
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  )
}

function ProductCard({ product, onAdd }: { product: Product; onAdd: () => void }) {
  const inStock = product.stock > 0

  return (
    <div className="rounded-2xl border bg-panel p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold">{product.name}</div>
          <div className="mt-1 text-xs text-subtle line-clamp-2">{product.description || '—'}</div>
        </div>
        <div className="rounded-full border bg-muted px-2 py-1 text-xs text-subtle">
          {inStock ? `${product.stock} in stock` : 'Out of stock'}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className="text-base font-semibold">{formatCurrency(Number(product.price))}</div>
        <div className="text-xs text-subtle">Seller: {product.seller_id?.slice(0, 6)}…</div>
      </div>

      <div className="mt-4 flex gap-2">
        <Link className="flex-1" to={`/products/${product.id}`}>
          <Button variant="secondary" className="w-full">
            View
          </Button>
        </Link>
        <Button className="w-28" disabled={!inStock} onClick={onAdd}>
          Add
        </Button>
      </div>
    </div>
  )
}
