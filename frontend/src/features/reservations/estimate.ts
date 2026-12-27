/**
 * Montant estimé indicatif (DEC-021, DEC-022) : uniquement pour la formule
 * « Nuit » (arrivée 22:00, départ 12:00 à partir du lendemain) = tarif Nuit de
 * la catégorie × nombre de nuits ; sinon `null` (« à calculer »).
 * Les valeurs `datetime-local` portent les heures métier (UTC, Abidjan).
 */
export function computeNightEstimate(
  arrival: string,
  departure: string,
  nightRate: number | null,
): number | null {
  if (nightRate === null || arrival === '' || departure === '') {
    return null
  }

  const [arrivalDate, arrivalTime] = arrival.split('T')
  const [departureDate, departureTime] = departure.split('T')

  if (
    arrivalDate === undefined ||
    departureDate === undefined ||
    arrivalTime !== '22:00' ||
    departureTime !== '12:00'
  ) {
    return null
  }

  const start = Date.parse(`${arrivalDate}T00:00:00Z`)
  const end = Date.parse(`${departureDate}T00:00:00Z`)

  if (Number.isNaN(start) || Number.isNaN(end)) {
    return null
  }

  const nights = Math.round((end - start) / 86_400_000)

  return nights > 0 ? nights * nightRate : null
}

const pad = (value: number): string => String(value).padStart(2, '0')

const utcDate = (date: Date): string =>
  `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`

/** Remplit « Nuit » : arrivée à 22:00 le jour choisi (ou aujourd'hui), départ à 12:00 le lendemain. */
export function nightRangeFrom(arrival: string): { arrival: string; departure: string } {
  const arrivalDate = arrival.includes('T') ? arrival.split('T')[0] : undefined
  const baseMs = arrivalDate === undefined ? NaN : Date.parse(`${arrivalDate}T00:00:00Z`)
  const startDay = Number.isNaN(baseMs) ? new Date() : new Date(baseMs)

  return {
    arrival: `${utcDate(startDay)}T22:00`,
    departure: `${utcDate(new Date(startDay.getTime() + 86_400_000))}T12:00`,
  }
}
