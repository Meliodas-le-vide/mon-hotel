import { createContext, useContext } from 'react'

export type Theme = 'light' | 'dark'

/** Clé de mémorisation du choix de thème dans le navigateur (DEC-020). */
export const THEME_STORAGE_KEY = 'mon-hotel-theme'

export type ThemeContextValue = {
  theme: Theme
  toggleTheme: () => void
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext)

  if (context === null) {
    throw new Error('useTheme doit être utilisé dans un ThemeProvider.')
  }

  return context
}
