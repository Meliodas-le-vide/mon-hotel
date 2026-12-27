import type { ReactNode } from 'react'

export type BadgeTone = 'brand' | 'success' | 'warning' | 'error' | 'info' | 'gray'

export type BadgeVariant = 'soft' | 'solid'

type BadgeProps = {
  tone?: BadgeTone
  variant?: BadgeVariant
  /** Point de couleur décoratif : le libellé texte reste toujours présent (§4.2, §13.3). */
  dot?: boolean
  children: ReactNode
  className?: string
}

const SOFT: Record<BadgeTone, string> = {
  brand: 'bg-primaire-clair text-brand-800',
  success: 'bg-success-50 text-success-700',
  warning: 'bg-warning-50 text-warning-700',
  error: 'bg-error-50 text-error-700',
  info: 'bg-info-50 text-info-700',
  gray: 'bg-gray-100 text-gray-700',
}

const SOLID: Record<BadgeTone, string> = {
  brand: 'bg-primaire text-white',
  success: 'bg-success-600 text-white',
  warning: 'bg-warning-600 text-white',
  error: 'bg-error-600 text-white',
  info: 'bg-info-600 text-white',
  gray: 'bg-gray-600 text-white',
}

const DOT: Record<BadgeTone, string> = {
  brand: 'bg-primaire',
  success: 'bg-success-500',
  warning: 'bg-warning-500',
  error: 'bg-error-500',
  info: 'bg-info-500',
  gray: 'bg-gray-400',
}

export function Badge({
  tone = 'gray',
  variant = 'soft',
  dot = false,
  children,
  className = '',
}: BadgeProps) {
  const styles = variant === 'solid' ? SOLID[tone] : SOFT[tone]

  return (
    <span
      data-tone={tone}
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${styles} ${className}`.trim()}
    >
      {dot && (
        <span
          aria-hidden="true"
          className={`h-1.5 w-1.5 rounded-full ${variant === 'solid' ? 'bg-white' : DOT[tone]}`}
        />
      )}
      {children}
    </span>
  )
}
