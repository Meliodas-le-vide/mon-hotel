import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

import { THEME_STORAGE_KEY, ThemeContext } from './themeContext'
import type { Theme, ThemeContextValue } from './themeContext'

function lireThemeMemorise(): Theme {
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light'
  } catch {
    // Stockage indisponible (navigation privée stricte) : thème clair par défaut.
    return 'light'
  }
}

/**
 * Thème clair / sombre du SPA (DEC-020) : la classe `dark` est posée sur
 * `<html>` (les jetons sombres de `styles/app.css` prennent le relais) et le
 * choix est mémorisé dans le navigateur. Thème clair par défaut.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(lireThemeMemorise)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')

    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch {
      // Stockage indisponible : le choix reste en mémoire pour la session.
    }
  }, [theme])

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'))
  }, [])

  const value = useMemo<ThemeContextValue>(() => ({ theme, toggleTheme }), [theme, toggleTheme])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
