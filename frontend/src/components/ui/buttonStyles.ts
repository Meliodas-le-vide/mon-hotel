export type ButtonVariant =
  'primary' | 'secondary' | 'ghost' | 'danger' | 'info' | 'success' | 'warning' | 'error'

export type ButtonSize = 'sm' | 'md'

const BASE =
  'inline-flex items-center justify-center gap-2 rounded-lg border font-semibold no-underline transition-colors disabled:cursor-not-allowed disabled:opacity-60'

const SIZES: Record<ButtonSize, string> = {
  sm: 'min-h-9 px-3 py-1.5 text-sm',
  md: 'min-h-11 px-4 py-2 text-sm',
}

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'border-primaire bg-primaire text-white hover:bg-primaire-survol',
  secondary: 'border-bordure bg-surface text-texte hover:bg-gray-50',
  ghost: 'border-transparent bg-transparent text-texte hover:bg-gray-100',
  danger: 'border-error-600 bg-error-600 text-white hover:bg-error-700 dark:hover:bg-error-500',
  // Variantes teintées selon l'état (DEC-019) : bordure 500, fond 50, texte 700.
  info: 'border-info-500 bg-info-50 text-info-700 hover:bg-info-100',
  success: 'border-success-500 bg-success-50 text-success-700 hover:bg-success-100',
  warning: 'border-warning-500 bg-warning-50 text-warning-700 hover:bg-warning-100',
  error: 'border-error-500 bg-error-50 text-error-700 hover:bg-error-100',
}

/**
 * Classes des boutons et liens d'action (DESIGN.md §5.1).
 * Cible tactile d'au moins 44 px de haut en taille `md` (cahier des charges §13.3).
 */
export function buttonClasses(variant: ButtonVariant = 'primary', size: ButtonSize = 'md'): string {
  return `${BASE} ${SIZES[size]} ${VARIANTS[variant]}`
}
