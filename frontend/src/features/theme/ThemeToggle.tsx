import { IconBase } from '../../components/ui/IconBase'
import { useTheme } from './themeContext'

/**
 * Bascule clair / sombre de l'en-tête (DEC-020), inspirée de `AppHeader` de la
 * référence : bouton rond bordé, icône lune en thème clair et soleil en thème
 * sombre, libellé accessible explicite.
 */
export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const label = theme === 'dark' ? 'Passer en mode clair' : 'Passer en mode sombre'

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className="flex h-10 w-10 items-center justify-center rounded-full border border-bordure bg-surface text-texte-attenue transition-colors hover:bg-gray-50 hover:text-texte"
    >
      <IconBase name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
    </button>
  )
}
