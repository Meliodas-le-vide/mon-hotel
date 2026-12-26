/** Classes communes aux champs de saisie (DESIGN.md §5.2). */
export function fieldControlClasses(invalid = false): string {
  return `w-full rounded-lg border bg-surface px-3 text-sm text-texte placeholder:text-gray-400 focus:border-focus disabled:bg-gray-100 disabled:text-gray-400 ${
    invalid ? 'border-error-500' : 'border-bordure'
  }`
}
