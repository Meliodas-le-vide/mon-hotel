type ButtonVariant = 'primary' | 'danger'

const BASE =
  'inline-flex min-h-11 items-center justify-center rounded-lg border px-4 py-2 font-semibold text-white no-underline transition-colors'

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'border-primaire bg-primaire hover:bg-primaire-fonce',
  danger: 'border-erreur bg-erreur hover:bg-erreur/90',
}

/**
 * Classes des boutons et liens d'action.
 * Cible tactile d'au moins 44 px de haut (cahier des charges §13.3).
 */
export function buttonClasses(variant: ButtonVariant = 'primary'): string {
  return `${BASE} ${VARIANTS[variant]}`
}
