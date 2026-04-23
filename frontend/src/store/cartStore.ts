import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Product } from '../lib/api'

export type CartItem = {
  product: Product
  quantity: number
}

type CartState = {
  items: CartItem[]
  add: (product: Product, quantity?: number) => void
  remove: (productId: string) => void
  setQuantity: (productId: string, quantity: number) => void
  clear: () => void
  subtotal: () => number
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      add: (product, quantity = 1) => {
        set((state) => {
          const existing = state.items.find((i) => i.product.id === product.id)
          if (!existing) return { items: [...state.items, { product, quantity }] }

          return {
            items: state.items.map((i) =>
              i.product.id === product.id ? { ...i, quantity: i.quantity + quantity } : i,
            ),
          }
        })
      },

      remove: (productId) => {
        set((state) => ({ items: state.items.filter((i) => i.product.id !== productId) }))
      },

      setQuantity: (productId, quantity) => {
        const nextQuantity = Math.max(1, Math.floor(quantity))
        set((state) => ({
          items: state.items.map((i) => (i.product.id === productId ? { ...i, quantity: nextQuantity } : i)),
        }))
      },

      clear: () => set({ items: [] }),

      subtotal: () => get().items.reduce((sum, i) => sum + Number(i.product.price) * i.quantity, 0),
    }),
    {
      name: 'cart-storage',
      partialize: (state) => ({ items: state.items }),
    },
  ),
)
