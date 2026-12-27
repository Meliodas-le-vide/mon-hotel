import type { BadgeTone } from '../../components/ui/Badge'
import type { ReservationStatus } from '../../services/api/reservations'

/** Couleurs et libellés des statuts de réservation (DEC-022) — jamais la couleur seule. */
export const RESERVATION_STATUS_META: Record<
  ReservationStatus,
  { label: string; tone: BadgeTone }
> = {
  confirmee: { label: 'Confirmée', tone: 'info' },
  arrivee: { label: 'Arrivée', tone: 'success' },
  annulee: { label: 'Annulée', tone: 'gray' },
  non_presentee: { label: 'Non présentée', tone: 'warning' },
}

export const RESERVATION_STATUS_ORDER: ReservationStatus[] = [
  'confirmee',
  'arrivee',
  'annulee',
  'non_presentee',
]
