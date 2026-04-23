import React from 'react'
import toast from 'react-hot-toast'
import { useForm } from 'react-hook-form'
import { useNavigate, Link } from 'react-router-dom'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Textarea } from '../components/ui/Textarea'
import { Badge } from '../components/ui/Badge'
import { useCartStore } from '../store/cartStore'
import { formatCurrency } from '../lib/format'
import { ordersAPI, paymentsAPI } from '../lib/api'

type FormValues = {
  nameOnCard: string
  cardNumber: string
  cardExpiry: string
  cardCvv: string
  shippingAddress: string
}

function last4(cardNumber: string) {
  const digits = cardNumber.replace(/\D/g, '')
  return digits.slice(-4)
}

export default function Checkout() {
  const navigate = useNavigate()
  const { items, subtotal, clear } = useCartStore((s) => ({
    items: s.items,
    subtotal: s.subtotal,
    clear: s.clear,
  }))

  const [submitting, setSubmitting] = React.useState(false)
  const [complete, setComplete] = React.useState<{ ordersCreated: number; totalPaid: number } | null>(null)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      nameOnCard: '',
      cardNumber: '',
      cardExpiry: '',
      cardCvv: '',
      shippingAddress: '',
    },
  })

  const cardNumberValue = watch('cardNumber')

  const total = subtotal()

  const onSubmit = async (values: FormValues) => {
    if (items.length === 0) {
      toast.error('Your cart is empty')
      return
    }

    setSubmitting(true)

    try {
      let ordersCreated = 0
      let totalPaid = 0

      // Backend supports single-product orders. For a cart, we create one order per item.
      for (const line of items) {
        const orderRes = await ordersAPI.create({
          productId: line.product.id,
          quantity: line.quantity,
        })

        const order = orderRes.data.data.order
        ordersCreated += 1

        const amount = Number(order.total_amount)
        await paymentsAPI.process({
          orderId: order.id,
          amount,
          paymentMethod: 'CARD',
          cardNumber: values.cardNumber,
          cardExpiry: values.cardExpiry,
          cardCvv: values.cardCvv,
        })

        totalPaid += amount
      }

      clear()
      setComplete({ ordersCreated, totalPaid })
      toast.success('Payment completed')
    } catch (e: any) {
      toast.error(e?.response?.data?.error || 'Checkout failed')
    } finally {
      setSubmitting(false)
    }
  }

  if (complete) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-lg font-semibold">Payment successful</div>
              <div className="mt-1 text-sm text-subtle">Transaction processed securely by the payment service.</div>
            </div>
            <Badge variant="success">COMPLETED</Badge>
          </div>
        </CardHeader>
        <CardBody>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border bg-muted p-5">
              <div className="text-sm font-semibold">Summary</div>
              <div className="mt-2 space-y-1 text-sm text-subtle">
                <div>Orders created: {complete.ordersCreated}</div>
                <div>Total paid: {formatCurrency(complete.totalPaid)}</div>
                <div>Card: •••• {last4(cardNumberValue || '') || '—'}</div>
              </div>
            </div>
            <div className="rounded-2xl border bg-muted p-5">
              <div className="text-sm font-semibold">Next</div>
              <div className="mt-2 text-sm text-subtle">View your order history or continue shopping.</div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link to="/orders">
                  <Button>Go to orders</Button>
                </Link>
                <Link to="/products">
                  <Button variant="secondary">Continue shopping</Button>
                </Link>
              </div>
            </div>
          </div>
        </CardBody>
      </Card>
    )
  }

  if (items.length === 0) {
    return (
      <Card>
        <CardHeader>
          <div className="text-lg font-semibold">Checkout</div>
          <div className="mt-1 text-sm text-subtle">Add products to your cart to checkout.</div>
        </CardHeader>
        <CardBody>
          <div className="flex items-center justify-between">
            <Link to="/products">
              <Button variant="secondary">Browse products</Button>
            </Link>
            <Button variant="ghost" onClick={() => navigate('/cart')}>
              Back to cart
            </Button>
          </div>
        </CardBody>
      </Card>
    )
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1.4fr,0.6fr]">
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-lg font-semibold">Checkout</div>
              <div className="mt-1 text-sm text-subtle">
                Demo payment: card number is encrypted server-side (AES-256-GCM).
              </div>
            </div>
            <Link to="/cart">
              <Button variant="secondary">Back to cart</Button>
            </Link>
          </div>
        </CardHeader>
        <CardBody>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="label" htmlFor="nameOnCard">Name on card</label>
                <Input id="nameOnCard" placeholder="Full name" {...register('nameOnCard', { required: 'Name is required' })} />
                {errors.nameOnCard ? <div className="error">{errors.nameOnCard.message}</div> : null}
              </div>
              <div>
                <label className="label" htmlFor="cardNumber">Card number</label>
                <Input
                  id="cardNumber"
                  inputMode="numeric"
                  placeholder="4242 4242 4242 4242"
                  {...register('cardNumber', {
                    required: 'Card number is required',
                    minLength: { value: 12, message: 'Invalid card number' },
                  })}
                />
                {errors.cardNumber ? <div className="error">{errors.cardNumber.message}</div> : null}
                <div className="help">Only last-4 is shown in UI. Raw card data is never persisted client-side.</div>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="label" htmlFor="cardExpiry">Expiry</label>
                <Input id="cardExpiry" placeholder="MM/YY" {...register('cardExpiry', { required: 'Expiry is required' })} />
                {errors.cardExpiry ? <div className="error">{errors.cardExpiry.message}</div> : null}
              </div>
              <div>
                <label className="label" htmlFor="cardCvv">CVV</label>
                <Input
                  id="cardCvv"
                  inputMode="numeric"
                  placeholder="123"
                  {...register('cardCvv', { required: 'CVV is required', minLength: { value: 3, message: 'Invalid CVV' } })}
                />
                {errors.cardCvv ? <div className="error">{errors.cardCvv.message}</div> : null}
              </div>
            </div>

            <div>
              <label className="label" htmlFor="shippingAddress">Shipping address</label>
              <Textarea id="shippingAddress" placeholder="Address (demo only)" {...register('shippingAddress')} />
              <div className="help">Order service does not persist shipping details in this demo.</div>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-2xl border bg-muted p-4">
              <div className="text-sm text-subtle">Paying with card •••• {last4(cardNumberValue || '') || '—'}</div>
              <div className="text-lg font-semibold">{formatCurrency(total)}</div>
            </div>

            <Button disabled={submitting} type="submit" className="w-full">
              {submitting ? 'Processing…' : 'Pay now'}
            </Button>

            <div className="text-xs text-subtle">
              Security note: in production, ensure HTTPS, PCI controls, and server-side validation.
            </div>
          </form>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <div className="text-sm font-semibold">Order summary</div>
          <div className="mt-1 text-sm text-subtle">One backend order per cart item.</div>
        </CardHeader>
        <CardBody>
          <div className="space-y-3">
            {items.map((i) => (
              <div key={i.product.id} className="flex items-start justify-between gap-3 rounded-2xl border bg-panel p-4">
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium">{i.product.name}</div>
                  <div className="mt-1 text-xs text-subtle">Qty {i.quantity}</div>
                </div>
                <div className="text-sm font-semibold">{formatCurrency(Number(i.product.price) * i.quantity)}</div>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>
    </div>
  )
}
