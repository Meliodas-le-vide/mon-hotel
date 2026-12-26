import type { BadgeTone } from '../../components/ui/Badge'
import type { RoomStatus } from '../../services/api/rooms'

export type RoomStatusMeta = {
  /** Libellé français affiché sur les tuiles, badges et boutons. */
  label: string
  /** Libellé au pluriel des compteurs de synthèse. */
  summaryLabel: string
  tone: BadgeTone
  icon: string
  tileClass: string
  iconClass: string
}

/** Ordre d'affichage des 4 états du lot 2 (DEC-015). */
export const ROOM_STATUS_ORDER: RoomStatus[] = ['libre', 'occupee', 'a_nettoyer', 'en_maintenance']

/**
 * États que l'on peut choisir manuellement : « Occupée » en est exclu
 * (il provient du check-in au lot 4 — DEC-016).
 */
export const MANUAL_ROOM_STATUSES: RoomStatus[] = ['libre', 'a_nettoyer', 'en_maintenance']

export const ROOM_STATUS_META: Record<RoomStatus, RoomStatusMeta> = {
  libre: {
    label: 'Libre',
    summaryLabel: 'Libres',
    tone: 'success',
    icon: 'check-circle',
    tileClass: 'border-success-500 bg-success-50 hover:bg-success-100',
    iconClass: 'text-success-700',
  },
  occupee: {
    label: 'Occupée',
    summaryLabel: 'Occupées',
    tone: 'brand',
    icon: 'bed',
    tileClass: 'border-primaire bg-primaire-clair hover:bg-brand-100',
    iconClass: 'text-brand-800',
  },
  a_nettoyer: {
    label: 'À nettoyer',
    summaryLabel: 'À nettoyer',
    tone: 'warning',
    icon: 'sparkles',
    tileClass: 'border-warning-500 bg-warning-50 hover:bg-warning-100',
    iconClass: 'text-warning-700',
  },
  en_maintenance: {
    label: 'En maintenance',
    summaryLabel: 'En maintenance',
    tone: 'error',
    icon: 'wrench',
    tileClass: 'border-error-500 bg-error-50 hover:bg-error-100',
    iconClass: 'text-error-700',
  },
}

/** Explication affichée pour une chambre occupée (DEC-016). */
export const OCCUPIED_STATE_MESSAGE =
  "Chambre occupée : l'état sera mis à jour automatiquement au check-out (lot 4)."
