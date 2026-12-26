import { apiFetch } from './client'

export type PermissionItem = {
  id: number
  code: string
  label: string
  module: string
}

export type RoleItem = {
  id: number
  code: string
  label: string
  description: string | null
  permissions: string[]
}

/** Rôle dont l'imputation sur chambre est interdite (DEC-009). */
export const BAR_MANAGER_CODE = 'bar_manager'

export const ADMIN_ROLE_CODE = 'admin'

/** Permissions que le rôle administrateur doit toujours conserver (garde-fou backend). */
export const ADMIN_REQUIRED_PERMISSIONS = ['users.manage', 'roles.manage']

/** Permission d'imputation sur chambre, interdite au rôle du bar (DEC-009). */
export const IMPUTE_PERMISSION = 'restaurant.orders.impute'

export async function listRoles(): Promise<RoleItem[]> {
  const data = await apiFetch<{ data: RoleItem[] }>('/api/roles')

  return data.data
}

export async function listPermissions(): Promise<PermissionItem[]> {
  const data = await apiFetch<{ data: PermissionItem[] }>('/api/permissions')

  return data.data
}

export async function updateRolePermissions(
  roleId: number,
  permissions: string[],
): Promise<RoleItem> {
  const data = await apiFetch<{ data: RoleItem }>(`/api/roles/${roleId}/permissions`, {
    method: 'PUT',
    body: JSON.stringify({ permissions }),
  })

  return data.data
}
