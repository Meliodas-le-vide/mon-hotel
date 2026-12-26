type StatusBadgeProps = {
  tone: 'success' | 'error' | 'neutral'
  label: string
}

const SYMBOLS: Record<StatusBadgeProps['tone'], string> = {
  success: '✓',
  error: '✕',
  neutral: '•',
}

const TONES: Record<StatusBadgeProps['tone'], string> = {
  success: 'border-succes bg-succes-fond text-succes',
  error: 'border-erreur bg-erreur-fond text-erreur',
  neutral: 'border-bordure bg-surface text-texte',
}

/**
 * Badge d'état : le texte et un symbole accompagnent toujours la couleur
 * (cahier des charges §4.2 et §13.3).
 */
export function StatusBadge({ tone, label }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-sm font-semibold ${TONES[tone]}`}
      data-tone={tone}
    >
      <span aria-hidden="true">{SYMBOLS[tone]}</span> {label}
    </span>
  )
}
