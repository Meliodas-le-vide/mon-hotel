const DATE_TIME_FORMATTER = new Intl.DateTimeFormat('fr-FR', {
  dateStyle: 'long',
  timeStyle: 'medium',
})

const SHORT_DATE_TIME_FORMATTER = new Intl.DateTimeFormat('fr-FR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

const SHORT_DAY_TIME_FORMATTER = new Intl.DateTimeFormat('fr-FR', {
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
})

/** Formate un horodatage ISO 8601 en date et heure françaises lisibles (§13.3). */
export function formatDateTimeFr(isoDate: string): string {
  const date = new Date(isoDate)

  if (Number.isNaN(date.getTime())) {
    return 'Date inconnue'
  }

  return DATE_TIME_FORMATTER.format(date)
}

/** Formate un horodatage ISO 8601 en date et heure courtes (ex. 28/12/2026 22:00). */
export function formatShortDateTimeFr(isoDate: string): string {
  const date = new Date(isoDate)

  if (Number.isNaN(date.getTime())) {
    return 'Date inconnue'
  }

  return SHORT_DATE_TIME_FORMATTER.format(date)
}

/** Formate un horodatage ISO 8601 en jour, mois et heure courts (ex. 28/12 22:00). */
export function formatShortDayTimeFr(isoDate: string): string {
  const date = new Date(isoDate)

  if (Number.isNaN(date.getTime())) {
    return 'Date inconnue'
  }

  return SHORT_DAY_TIME_FORMATTER.format(date)
}

/**
 * Valeur d'un champ `datetime-local` depuis un horodatage ISO, exprimée dans
 * le fuseau métier de l'établissement (Africa/Abidjan = UTC, §1.5) : le SPA
 * affiche et saisit les heures métier, quel que soit le fuseau du poste.
 */
export function toLocalDateTimeInput(isoDate: string): string {
  const date = new Date(isoDate)

  if (Number.isNaN(date.getTime())) {
    return ''
  }

  const pad = (value: number) => String(value).padStart(2, '0')

  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}T${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}`
}

/**
 * Convertit une valeur `datetime-local` (heures métier, UTC) en horodatage
 * ISO 8601 explicite pour l'API (`2026-12-28T22:00:00+00:00`).
 */
export function toApiDateTime(value: string): string {
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value) ? `${value}:00+00:00` : value
}
