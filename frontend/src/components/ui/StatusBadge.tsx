type StatusBadgeProps = {
  tone: 'success' | 'error' | 'neutral'
  label: string
}

const SYMBOLS: Record<StatusBadgeProps['tone'], string> = {
  success: '✓',
  error: '✕',
  neutral: '•',
}

/**
 * Badge d'état : le texte et un symbole accompagnent toujours la couleur
 * (cahier des charges §4.2 et §13.3).
 */
export function StatusBadge({ tone, label }: StatusBadgeProps) {
  return (
    <span className={`badge badge--${tone}`} data-tone={tone}>
      <span aria-hidden="true">{SYMBOLS[tone]}</span> {label}
    </span>
  )
}
