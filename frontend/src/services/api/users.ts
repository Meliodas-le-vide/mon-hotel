import { apiFetch } from './client'

export type UserRole = { code: string; label: string }

export type UserItem = {
  id: number
  name: string
  username: string
  email: string | null
  is_active: boolean
  must_change_password: boolean
  roles: UserRole[]
  permissions?: string[]
  created_at: string | null
}

export type PaginationMeta = {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export type Paginated<T> = {
  data: T[]
  meta: PaginationMeta
  links: {
    first: string | null
    last: string | null
    prev: string | null
    next: string | null
  }
}

export async function listUsers(
  params: { page?: number; search?: string } = {},
): Promise<Paginated<UserItem>> {
  const query = new URLSearchParams()

  if (params.page !== undefined && params.page > 1) {
    query.set('page', String(params.page))
  }
  if (params.search !== undefined && params.search !== '') {
    query.set('search', params.search)
  }

  const suffix = query.toString() === '' ? '' : `?${query.toString()}`

  return apiFetch<Paginated<UserItem>>(`/api/users${suffix}`)
}

export type CreateUserPayload = {
  name: string
  username: string
  email?: string | null
  roles: string[]
  password: string
  password_confirmation: string
}

export async function createUser(payload: CreateUserPayload): Promise<UserItem> {
  const data = await apiFetch<{ data: UserItem }>('/api/users', {
    method: 'POST',
    body: JSON.stringify(payload),
  })

  return data.data
}

export type UpdateUserPayload = {
  name?: string
  username?: string
  email?: string | null
  roles?: string[]
}

export async function updateUser(id: number, payload: UpdateUserPayload): Promise<UserItem> {
  const data = await apiFetch<{ data: UserItem }>(`/api/users/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })

  return data.data
}

export async function activateUser(id: number): Promise<UserItem> {
  const data = await apiFetch<{ data: UserItem }>(`/api/users/${id}/activate`, { method: 'POST' })

  return data.data
}

export async function deactivateUser(id: number): Promise<UserItem> {
  const data = await apiFetch<{ data: UserItem }>(`/api/users/${id}/deactivate`, { method: 'POST' })

  return data.data
}

export async function resetUserPassword(
  id: number,
  payload: { password: string; password_confirmation: string },
): Promise<UserItem> {
  const data = await apiFetch<{ data: UserItem }>(`/api/users/${id}/password`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })

  return data.data
}
