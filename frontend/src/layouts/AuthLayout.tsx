import React from 'react'
import { Outlet } from 'react-router-dom'

export function AuthLayout() {
  // Full-page layout for auth screens – each page is responsible for its own chrome
  return <Outlet />
}
