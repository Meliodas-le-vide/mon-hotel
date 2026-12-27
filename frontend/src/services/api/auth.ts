import { apiFetch, ensureCsrfCookie } from './client'

export type RoleSummary = { code: string; label: string }

/** Utilisateur connecté tel que renvoyé par l'API (`/api/login`, `/api/me`). */
export type AuthUser = {
  id: number
  name: string
  username: string
  email: string | null
  phone: string | null
  is_active: boolean
  must_change_password: boolean
  roles: RoleSummary[]
  permissions: string[]
  created_at: string | null
}

export async function login(username: string, password: string): Promise<AuthUser> {
  await ensureCsrfCookie()

  const data = await apiFetch<{ user: AuthUser }>('/api/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  })

  return data.user
}

export async function logout(): Promise<void> {
  await apiFetch<void>('/api/logout', { method: 'POST' })
}

export async function fetchMe(): Promise<AuthUser> {
  const data = await apiFetch<{ user: AuthUser }>('/api/me')

  return data.user
}

export type ChangePasswordPayload = {
  current_password: string
  password: string
  password_confirmation: string
}

export async function changeOwnPassword(payload: ChangePasswordPayload): Promise<void> {
  await apiFetch<void>('/api/password', {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export type ProfilePayload = {
  email?: string | null
  phone?: string | null
}

/** « Mon profil » (DEC-021, DEC-022) : l'utilisateur modifie son e-mail et son téléphone. */
export async function updateOwnProfile(payload: ProfilePayload): Promise<AuthUser> {
  const data = await apiFetch<{ data: AuthUser }>('/api/profile', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })

  return data.data
}
