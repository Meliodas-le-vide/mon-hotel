export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'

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
  danger: 'border-error-600 bg-error-600 text-white hover:bg-error-700',
}

/**
 * Classes des boutons et liens d'action (DESIGN.md §5.1).
 * Cible tactile d'au moins 44 px de haut en taille `md` (cahier des charges §13.3).
 */
export function buttonClasses(variant: ButtonVariant = 'primary', size: ButtonSize = 'md'): string {
  return `${BASE} ${SIZES[size]} ${VARIANTS[variant]}`
}
