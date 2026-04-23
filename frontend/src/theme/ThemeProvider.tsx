import React from 'react'

export type ThemeMode = 'light' | 'dark' | 'system'

type ThemeContextValue = {
  mode: ThemeMode
  resolved: 'light' | 'dark'
  setMode: (mode: ThemeMode) => void
  toggle: () => void
}

const ThemeContext = React.createContext<ThemeContextValue | null>(null)

const STORAGE_KEY = 'marketplace.theme'

function getSystemTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light'
  return window.matchMedia?.('(prefers-color-scheme: dark)')?.matches ? 'dark' : 'light'
}

function applyThemeClass(resolved: 'light' | 'dark') {
  const root = document.documentElement
  root.classList.toggle('dark', resolved === 'dark')
  root.style.colorScheme = resolved
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = React.useState<ThemeMode>(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'light' || stored === 'dark' || stored === 'system') return stored
    return 'system'
  })

  const [resolved, setResolved] = React.useState<'light' | 'dark'>(() => {
    return mode === 'system' ? getSystemTheme() : mode
  })

  React.useEffect(() => {
    const nextResolved = mode === 'system' ? getSystemTheme() : mode
    setResolved(nextResolved)
    applyThemeClass(nextResolved)
    localStorage.setItem(STORAGE_KEY, mode)
  }, [mode])

  React.useEffect(() => {
    if (mode !== 'system') return
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)')
    if (!mq) return

    const onChange = () => {
      const nextResolved = getSystemTheme()
      setResolved(nextResolved)
      applyThemeClass(nextResolved)
    }

    mq.addEventListener?.('change', onChange)
    return () => mq.removeEventListener?.('change', onChange)
  }, [mode])

  const setMode = React.useCallback((next: ThemeMode) => {
    setModeState(next)
  }, [])

  const toggle = React.useCallback(() => {
    setModeState((prev) => {
      const currentResolved = prev === 'system' ? getSystemTheme() : prev
      return currentResolved === 'dark' ? 'light' : 'dark'
    })
  }, [])

  const value = React.useMemo<ThemeContextValue>(() => ({ mode, resolved, setMode, toggle }), [mode, resolved, setMode, toggle])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const ctx = React.useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider')
  return ctx
}
