import type { ClientItem } from '../services/api/clients'
import type { AvailabilityRoom, ReservationItem } from '../services/api/reservations'
import type { PaginationMeta } from '../services/api/users'

export const clientKouassi: ClientItem = {
  id: 1,
  first_name: 'Awa',
  last_name: 'Kouassi',
  full_name: 'Awa Kouassi',
  phone: '+225 07 07 07 07 07',
  email: 'awa.kouassi@example.test',
  address: null,
  identity_document_type: null,
  identity_document_number: null,
  notes: null,
  reservations_count: 1,
  created_at: '2026-12-27T09:00:00+00:00',
  updated_at: '2026-12-27T09:00:00+00:00',
}

export const clientKoffi: ClientItem = {
  ...clientKouassi,
  id: 2,
  first_name: 'Yao',
  last_name: 'Koffi',
  full_name: 'Yao Koffi',
  phone: '+225 07 00 00 00 09',
  email: null,
  reservations_count: 0,
}

export const reservationKouassi: ReservationItem = {
  id: 1,
  reference: 'RES-2026-0001',
  status: 'confirmee',
  status_label: 'Confirmée',
  client: {
    id: 1,
    full_name: 'Awa Kouassi',
    first_name: 'Awa',
    last_name: 'Kouassi',
    phone: '+225 07 07 07 07 07',
  },
  room: { id: 1, name: 'Katiola', category: { code: 'cat-1', name: 'En bas' } },
  expected_arrival_at: '2026-12-28T22:00:00+00:00',
  expected_departure_at: '2026-12-29T12:00:00+00:00',
  estimated_amount: 10000,
  notes: null,
  created_by: null,
  cancelled_at: null,
  cancellation_reason: null,
  created_at: '2026-12-27T10:00:00+00:00',
  updated_at: '2026-12-27T10:00:00+00:00',
}

export const reservationKoffiAnnulee: ReservationItem = {
  ...reservationKouassi,
  id: 2,
  reference: 'RES-2026-0002',
  status: 'annulee',
  status_label: 'Annulée',
  client: {
    id: 2,
    full_name: 'Yao Koffi',
    first_name: 'Yao',
    last_name: 'Koffi',
    phone: '+225 07 00 00 00 09',
  },
  room: { id: 2, name: 'Daloa', category: { code: 'cat-1', name: 'En bas' } },
  estimated_amount: null,
  cancelled_at: '2026-12-27T11:00:00+00:00',
  cancellation_reason: 'Client empêché',
}

export function paginated<T>(rows: T[], meta: Partial<PaginationMeta> = {}) {
  const current = meta.current_page ?? 1
  const last = meta.last_page ?? 1
  const total = meta.total ?? rows.length

  return {
    data: rows,
    meta: { current_page: current, last_page: last, per_page: 15, total },
    links: { first: null, last: null, prev: null, next: null },
  }
}

export const availabilityRooms: AvailabilityRoom[] = [
  {
    id: 1,
    name: 'Katiola',
    category: { code: 'cat-1', name: 'En bas' },
    floor_or_area: 'En bas',
    operational_status: 'libre',
    operational_status_label: 'Libre',
    night_rate: 10000,
    available: true,
    warning: null,
  },
  {
    id: 2,
    name: 'Daloa',
    category: { code: 'cat-1', name: 'En bas' },
    floor_or_area: 'En bas',
    operational_status: 'libre',
    operational_status_label: 'Libre',
    night_rate: 10000,
    available: false,
    warning: null,
  },
  {
    id: 3,
    name: 'Divo',
    category: { code: 'cat-1', name: 'En bas' },
    floor_or_area: 'En bas',
    operational_status: 'en_maintenance',
    operational_status_label: 'En maintenance',
    night_rate: 10000,
    available: true,
    warning: "Chambre en maintenance : elle devra être remise en service avant l'arrivée.",
  },
]
