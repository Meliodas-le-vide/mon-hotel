import { apiFetch } from './client'

/** États opérationnels des chambres (DEC-015) ; « Occupée » n'est jamais choisi à la main (DEC-016). */
export type RoomStatus = 'libre' | 'occupee' | 'a_nettoyer' | 'en_maintenance'

export type RoomCategoryRef = { id: number; code: string; name: string }

export type RoomItem = {
  id: number
  name: string
  category: RoomCategoryRef | null
  floor_or_area: string
  description: string | null
  operational_status: RoomStatus
  operational_status_label: string
  is_active: boolean
  night_rate: number | null
}

export type RoomRate = {
  rate_type: string
  label: string
  duration_value: number | null
  duration_unit: string | null
  amount: number
}

export type RoomCategoryItem = {
  id: number
  code: string
  name: string
  description: string | null
  night_rate: number | null
  rates: RoomRate[]
}

/** Les 20 chambres réelles avec catégorie, état et tarif de nuit (`rooms.view`). */
export async function listRooms(): Promise<RoomItem[]> {
  const data = await apiFetch<{ data: RoomItem[] }>('/api/rooms')

  return data.data
}

/** Catégories et grille tarifaire par catégorie (§5.3, `rooms.view`). */
export async function listRoomCategories(): Promise<RoomCategoryItem[]> {
  const data = await apiFetch<{ data: RoomCategoryItem[] }>('/api/room-categories')

  return data.data
}

export type UpdateRoomPayload = {
  name?: string
  room_category_id?: number
  floor_or_area?: string
  description?: string | null
  is_active?: boolean
}

/** Modifie une chambre (`rooms.manage`) : renommage, catégorie, activation. */
export async function updateRoom(id: number, payload: UpdateRoomPayload): Promise<RoomItem> {
  const data = await apiFetch<{ data: RoomItem }>(`/api/rooms/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })

  return data.data
}

/** Change l'état opérationnel d'une chambre (`rooms.status`, DEC-016). */
export async function changeRoomStatus(id: number, status: RoomStatus): Promise<RoomItem> {
  const data = await apiFetch<{ data: RoomItem }>(`/api/rooms/${id}/status`, {
    method: 'POST',
    body: JSON.stringify({ status }),
  })

  return data.data
}
