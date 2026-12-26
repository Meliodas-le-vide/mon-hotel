const DATE_TIME_FORMATTER = new Intl.DateTimeFormat('fr-FR', {
  dateStyle: 'long',
  timeStyle: 'medium',
})

/** Formate un horodatage ISO 8601 en date et heure françaises lisibles (§13.3). */
export function formatDateTimeFr(isoDate: string): string {
  const date = new Date(isoDate)

  if (Number.isNaN(date.getTime())) {
    return 'Date inconnue'
  }

  return DATE_TIME_FORMATTER.format(date)
}
