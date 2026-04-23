import type { UserRole } from '../../store/authStore'

export type NavItem = {
  label: string
  to: string
  roles?: UserRole[]
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'Products', to: '/products' },
  { label: 'Cart', to: '/cart', roles: ['BUYER'] },
  { label: 'Orders', to: '/orders', roles: ['BUYER', 'SELLER', 'ADMIN'] },
  { label: 'Dashboard', to: '/dashboard', roles: ['BUYER', 'SELLER', 'ADMIN'] },
]

export function canAccess(item: NavItem, role: UserRole | undefined | null) {
  if (!item.roles || item.roles.length === 0) return true
  if (!role) return false
  return item.roles.includes(role)
}
