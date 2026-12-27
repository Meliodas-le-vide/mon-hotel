import { apiFetch } from './client'
import type { Paginated } from './users'

export type AuditUser = { id: number; name: string; username: string }

export type AuditEntry = {
  id: number
  created_at: string | null
  user: AuditUser | null
  actor_username: string | null
  action: string
  entity: string | null
  entity_id: string | null
  old_values: Record<string, unknown>
  new_values: Record<string, unknown>
  ip_address: string | null
  user_agent: string | null
  request_id: string | null
}

export type AuditFilters = {
  page?: number
  action?: string
  from?: string
  to?: string
  user?: string
}

/** Libellés français des actions du lot 1 (DEC-013). */
export const ACTION_LABELS: Record<string, string> = {
  'auth.login': 'Connexion',
  'auth.login_failed': 'Échec de connexion',
  'auth.logout': 'Déconnexion',
  'user.created': 'Compte créé',
  'user.updated': 'Compte modifié',
  'user.activated': 'Compte réactivé',
  'user.deactivated': 'Compte désactivé',
  'user.password_reset': 'Mot de passe réinitialisé',
  'user.password_changed': 'Mot de passe changé',
  'role.permissions_updated': "Permissions d'un rôle modifiées",
  'room.updated': 'Chambre modifiée',
  'room.status_updated': "État d'une chambre modifié",
  'client.created': 'Client créé',
  'client.updated': 'Client modifié',
  'reservation.created': 'Réservation créée',
  'reservation.updated': 'Réservation modifiée',
  'reservation.cancelled': 'Réservation annulée',
  'reservation.no_show': 'Non-présentation enregistrée',
  'user.profile_updated': 'Profil modifié',
}

export async function listAuditLogs(filters: AuditFilters = {}): Promise<Paginated<AuditEntry>> {
  const query = new URLSearchParams()

  if (filters.page !== undefined && filters.page > 1) {
    query.set('page', String(filters.page))
  }
  for (const cle of ['action', 'from', 'to', 'user'] as const) {
    const valeur = filters[cle]
    if (valeur !== undefined && valeur !== '') {
      query.set(cle, valeur)
    }
  }

  const suffix = query.toString() === '' ? '' : `?${query.toString()}`

  return apiFetch<Paginated<AuditEntry>>(`/api/audit-logs${suffix}`)
}
