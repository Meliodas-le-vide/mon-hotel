import { apiFetch } from './client'
import type { Paginated } from './users'

export type ReservationStatus = 'confirmee' | 'arrivee' | 'annulee' | 'non_presentee'

export type ReservationClient = {
  id: number
  full_name: string
  first_name: string | null
  last_name: string
  phone: string
}

export type ReservationRoom = {
  id: number
  name: string
  category: { code: string; name: string }
}

export type ReservationItem = {
  id: number
  reference: string
  status: ReservationStatus
  status_label: string
  client: ReservationClient
  room: ReservationRoom
  expected_arrival_at: string
  expected_departure_at: string
  estimated_amount: number | null
  notes: string | null
  created_by: { id: number; name: string | null; username: string | null } | null
  cancelled_at: string | null
  cancellation_reason: string | null
  created_at: string | null
  updated_at: string | null
}

export type ReservationResult = { data: ReservationItem; warnings: string[] }

export type ReservationFilters = {
  page?: number
  status?: string
  room_id?: number
  client_id?: number
  search?: string
  from?: string
  to?: string
}

export type ReservationPayload = {
  client_id: number
  room_id: number
  expected_arrival_at: string
  expected_departure_at: string
  notes?: string | null
}

export async function listReservations(
  filters: ReservationFilters = {},
): Promise<Paginated<ReservationItem>> {
  const query = new URLSearchParams()

  if (filters.page !== undefined && filters.page > 1) {
    query.set('page', String(filters.page))
  }
  for (const key of ['status', 'search', 'from', 'to'] as const) {
    const value = filters[key]
    if (value !== undefined && value !== '') {
      query.set(key, value)
    }
  }
  if (filters.room_id !== undefined) {
    query.set('room_id', String(filters.room_id))
  }
  if (filters.client_id !== undefined) {
    query.set('client_id', String(filters.client_id))
  }

  const suffix = query.toString() === '' ? '' : `?${query.toString()}`

  return apiFetch<Paginated<ReservationItem>>(`/api/reservations${suffix}`)
}

function toResult(payload: { data: ReservationItem; warnings?: string[] }): ReservationResult {
  return { data: payload.data, warnings: payload.warnings ?? [] }
}

export async function createReservation(payload: ReservationPayload): Promise<ReservationResult> {
  const response = await apiFetch<{ data: ReservationItem; warnings?: string[] }>(
    '/api/reservations',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  )

  return toResult(response)
}

export async function updateReservation(
  id: number,
  payload: ReservationPayload,
): Promise<ReservationResult> {
  const response = await apiFetch<{ data: ReservationItem; warnings?: string[] }>(
    `/api/reservations/${id}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
  )

  return toResult(response)
}

export async function cancelReservation(id: number, reason?: string): Promise<ReservationResult> {
  const response = await apiFetch<{ data: ReservationItem; warnings?: string[] }>(
    `/api/reservations/${id}/cancel`,
    {
      method: 'POST',
      body: JSON.stringify({ reason: reason === undefined || reason === '' ? null : reason }),
    },
  )

  return toResult(response)
}

export async function markReservationNoShow(id: number): Promise<ReservationResult> {
  const response = await apiFetch<{ data: ReservationItem; warnings?: string[] }>(
    `/api/reservations/${id}/no-show`,
    { method: 'POST' },
  )

  return toResult(response)
}

export type AvailabilityRoom = {
  id: number
  name: string
  category: { code: string; name: string }
  floor_or_area: string
  operational_status: 'libre' | 'occupee' | 'a_nettoyer' | 'en_maintenance'
  operational_status_label: string
  night_rate: number | null
  available: boolean
  warning: string | null
}

export async function getAvailability(
  arrival: string,
  departure: string,
): Promise<AvailabilityRoom[]> {
  const query = new URLSearchParams({ arrival, departure })
  const response = await apiFetch<{ data: AvailabilityRoom[] }>(
    `/api/availability?${query.toString()}`,
  )

  return response.data
}
