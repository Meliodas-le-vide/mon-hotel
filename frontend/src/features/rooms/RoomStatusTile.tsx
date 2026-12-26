import { IconBase } from '../../components/ui/IconBase'
import type { RoomItem } from '../../services/api/rooms'
import { ROOM_STATUS_META } from './roomStatus'

type RoomStatusTileProps = {
  room: RoomItem
  onOpen: (room: RoomItem) => void
}

/**
 * Tuile du plan des chambres (DESIGN.md §6.1, DEC-017) : nom de la chambre,
 * icône et libellé de l'état (jamais la couleur seule), cible tactile
 * confortable sur téléphone et tablette.
 */
export function RoomStatusTile({ room, onOpen }: RoomStatusTileProps) {
  const meta = ROOM_STATUS_META[room.operational_status]

  return (
    <button
      type="button"
      onClick={() => onOpen(room)}
      aria-label={`${room.name} — ${meta.label}`}
      className={`flex min-h-[84px] w-full flex-col justify-between gap-2 rounded-xl border-2 p-3 text-left transition-colors ${meta.tileClass}`}
    >
      <span className="flex w-full items-start justify-between gap-2">
        <span className="text-sm leading-tight font-semibold break-words text-titre">
          {room.name}
        </span>
        <IconBase name={meta.icon} size={18} className={meta.iconClass} />
      </span>
      <span className="text-[11px] font-semibold text-texte-attenue">
        {meta.label}
        {!room.is_active && ' · désactivée'}
      </span>
    </button>
  )
}
