const FCFA_FORMATTER = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 })

/** Formate un montant en FCFA avec séparateurs français (§13.3). */
export function formatFcfa(amount: number): string {
  return `${FCFA_FORMATTER.format(amount)} FCFA`
}
