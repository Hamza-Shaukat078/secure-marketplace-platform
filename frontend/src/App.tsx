import React from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuthStore, type UserRole } from './store/authStore'

import { ShellLayout } from './components/shell/ShellLayout'
import { AuthLayout } from './layouts/AuthLayout'

import Home from './pages/Home'
import Products from './pages/Products'
import ProductDetails from './pages/ProductDetails'
import Cart from './pages/Cart'
import Orders from './pages/Orders'
import Dashboard from './pages/Dashboard'
import Checkout from './pages/Checkout'
import Login from './pages/Login'
import Register from './pages/Register'
import NotFound from './pages/NotFound'

type ProtectedProps = {
  children: React.ReactNode
  roles?: UserRole[]
}

function ProtectedRoute({ children, roles = [] }: ProtectedProps) {
  const { user, isAuthenticated } = useAuthStore((s) => ({
    user: s.user,
    isAuthenticated: s.isAuthenticated,
  }))

  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (roles.length > 0 && !roles.includes(user?.role ?? '')) return <Navigate to="/" replace />
  return <>{children}</>
}

export default function App() {
  return (
    <Routes>
      <Route element={<ShellLayout />}>
        <Route index element={<Home />} />
        <Route path="products" element={<Products />} />
        <Route path="products/:id" element={<ProductDetails />} />
        <Route
          path="cart"
          element={
            <ProtectedRoute roles={['BUYER', 'ADMIN']}>
              <Cart />
            </ProtectedRoute>
          }
        />
        <Route
          path="checkout"
          element={
            <ProtectedRoute roles={['BUYER', 'ADMIN']}>
              <Checkout />
            </ProtectedRoute>
          }
        />
        <Route
          path="orders"
          element={
            <ProtectedRoute>
              <Orders />
            </ProtectedRoute>
          }
        />
        <Route
          path="dashboard"
          element={
            <ProtectedRoute roles={['BUYER', 'SELLER', 'ADMIN']}>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route element={<AuthLayout />}>
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
      </Route>
    </Routes>
  )
}
