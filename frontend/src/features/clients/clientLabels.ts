/** Libellé du nombre de réservations (« 0 réservation », « 1 réservation », « 2 réservations »). */
export function reservationsLabel(count: number): string {
  return `${count} réservation${count > 1 ? 's' : ''}`
}
