import { IconBase } from '../../components/ui/IconBase'
import type { RoomItem } from '../../services/api/rooms'
import { ROOM_STATUS_META } from './roomStatus'

type RoomStatusTileProps = {
  room: RoomItem
  onOpen: (room: RoomItem) => void
}

/**
 * Tuile du plan des chambres, alignée sur la référence
 * `_references/hotel-react/src/components/hotel/RoomStatusTile.tsx`
 * (DESIGN.md §6.1, DEC-017, DEC-018) : nom en gras, icône de 15 px à droite,
 * libellé d'état en dessous, dans la teinte de l'état (bordure 200, fond 50,
 * texte 700) ; cible tactile d'au moins 64 px.
 */
export function RoomStatusTile({ room, onOpen }: RoomStatusTileProps) {
  const meta = ROOM_STATUS_META[room.operational_status]

  return (
    <button
      type="button"
      onClick={() => onOpen(room)}
      aria-label={`${room.name} — ${meta.label}`}
      className={`flex min-h-16 w-full flex-col items-start gap-1 rounded-xl border p-3 text-left transition hover:shadow-theme-md ${meta.tileClass}`}
    >
      <span className="flex w-full items-center justify-between gap-2">
        <span className="text-sm font-bold break-words">{room.name}</span>
        <IconBase name={meta.icon} size={15} />
      </span>
      <span className="text-[11px] opacity-80">
        {meta.label}
        {!room.is_active && ' · désactivée'}
      </span>
    </button>
  )
}
