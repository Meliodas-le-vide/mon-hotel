import { apiFetch } from './client'
import type { ReservationItem } from './reservations'
import type { Paginated } from './users'

export type ClientItem = {
  id: number
  first_name: string | null
  last_name: string
  full_name: string
  phone: string
  email: string | null
  address: string | null
  identity_document_type: string | null
  identity_document_number: string | null
  notes: string | null
  reservations_count: number
  reservations?: ReservationItem[]
  created_at: string | null
  updated_at: string | null
}

export type ClientPayload = {
  last_name: string
  phone: string
  first_name?: string | null
  email?: string | null
  address?: string | null
  identity_document_type?: string | null
  identity_document_number?: string | null
  notes?: string | null
}

export async function listClients(
  params: { page?: number; search?: string } = {},
): Promise<Paginated<ClientItem>> {
  const query = new URLSearchParams()

  if (params.page !== undefined && params.page > 1) {
    query.set('page', String(params.page))
  }
  if (params.search !== undefined && params.search !== '') {
    query.set('search', params.search)
  }

  const suffix = query.toString() === '' ? '' : `?${query.toString()}`

  return apiFetch<Paginated<ClientItem>>(`/api/clients${suffix}`)
}

export async function getClient(id: number): Promise<ClientItem> {
  const data = await apiFetch<{ data: ClientItem }>(`/api/clients/${id}`)

  return data.data
}

export async function createClient(payload: ClientPayload): Promise<ClientItem> {
  const data = await apiFetch<{ data: ClientItem }>('/api/clients', {
    method: 'POST',
    body: JSON.stringify(payload),
  })

  return data.data
}

export async function updateClient(id: number, payload: ClientPayload): Promise<ClientItem> {
  const data = await apiFetch<{ data: ClientItem }>(`/api/clients/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })

  return data.data
}
