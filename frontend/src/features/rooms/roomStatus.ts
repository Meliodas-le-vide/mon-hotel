import type { BadgeTone } from '../../components/ui/Badge'
import type { ButtonVariant } from '../../components/ui/buttonStyles'
import type { RoomStatus } from '../../services/api/rooms'

export type RoomStatusMeta = {
  /** Libellé français affiché sur les tuiles, badges et boutons. */
  label: string
  /** Libellé au pluriel des compteurs de synthèse. */
  summaryLabel: string
  tone: BadgeTone
  /** Icône de l'état (15 px sur les tuiles) — reprise de la référence `RoomStatusTile`. */
  icon: string
  /** Bordure 1 px teinte 200, fond teinte 50, texte teinte 700 (DEC-018). */
  tileClass: string
  /** Couleur du point de la légende (DEC-018). */
  dotClass: string
  /** Variante colorée du bouton « état courant » dans la fenêtre (DEC-019). */
  buttonVariant: ButtonVariant
}

/** Ordre d'affichage des 4 états du lot 2 (DEC-015). */
export const ROOM_STATUS_ORDER: RoomStatus[] = ['libre', 'occupee', 'a_nettoyer', 'en_maintenance']

/**
 * États que l'on peut choisir manuellement : « Occupée » en est exclu
 * (il provient du check-in au lot 4 — DEC-016).
 */
export const MANUAL_ROOM_STATUSES: RoomStatus[] = ['libre', 'a_nettoyer', 'en_maintenance']

/**
 * Couleurs et icônes des états (DEC-019, qui corrige DEC-018) :
 * « Libre » en bleu (`info`), « Occupée » en vert (`success`), « À nettoyer »
 * en orange (`warning`) avec un balai, « En maintenance » en rouge (`error`)
 * avec une clé à molette. Appliquées partout : tuiles, légende, badge,
 * bouton de l'état courant.
 */
export const ROOM_STATUS_META: Record<RoomStatus, RoomStatusMeta> = {
  libre: {
    label: 'Libre',
    summaryLabel: 'Libres',
    tone: 'info',
    icon: 'bed',
    tileClass: 'border-info-200 bg-info-50 text-info-700',
    dotClass: 'bg-info-500',
    buttonVariant: 'info',
  },
  occupee: {
    label: 'Occupée',
    summaryLabel: 'Occupées',
    tone: 'success',
    icon: 'users',
    tileClass: 'border-success-200 bg-success-50 text-success-700',
    dotClass: 'bg-success-500',
    buttonVariant: 'success',
  },
  a_nettoyer: {
    label: 'À nettoyer',
    summaryLabel: 'À nettoyer',
    tone: 'warning',
    icon: 'broom',
    tileClass: 'border-warning-200 bg-warning-50 text-warning-700',
    dotClass: 'bg-warning-500',
    buttonVariant: 'warning',
  },
  en_maintenance: {
    label: 'En maintenance',
    summaryLabel: 'En maintenance',
    tone: 'error',
    icon: 'wrench',
    tileClass: 'border-error-200 bg-error-50 text-error-700',
    dotClass: 'bg-error-500',
    buttonVariant: 'error',
  },
}

/** Explication affichée pour une chambre occupée (DEC-016). */
export const OCCUPIED_STATE_MESSAGE =
  "Chambre occupée : l'état sera mis à jour automatiquement au check-out (lot 4)."
