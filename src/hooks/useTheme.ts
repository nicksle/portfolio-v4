import { useEffect, useState } from 'react'

export type Theme = 'light' | 'dark'
const KEY = 'nkle-theme'

/**
 * The site's colour theme: light (paper and ink) or dark (near-black and
 * off-white). Set as data-theme on <html>; remembered in this browser.
 */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => {
    try { return localStorage.getItem(KEY) === 'dark' ? 'dark' : 'light' } catch { return 'light' }
  })
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem(KEY, theme) } catch { /* storage off */ }
  }, [theme])
  return [theme, setTheme] as const
}
