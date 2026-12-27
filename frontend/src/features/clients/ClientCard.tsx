import { Avatar } from '../../components/ui/Avatar'
import { IconBase } from '../../components/ui/IconBase'
import type { ClientItem } from '../../services/api/clients'
import { reservationsLabel } from './clientLabels'

type ClientCardProps = {
  client: ClientItem
  onOpen: (client: ClientItem) => void
}

/**
 * Carte client (DEC-022), inspirée de `GuestCard` de la référence : initiales,
 * nom, téléphone et nombre de réservations ; sans niveaux Gold/Silver.
 */
export function ClientCard({ client, onOpen }: ClientCardProps) {
  return (
    <button
      type="button"
      onClick={() => onOpen(client)}
      className="flex w-full items-center gap-4 rounded-2xl border border-bordure bg-surface p-4 text-left shadow-theme-sm transition hover:shadow-theme-md"
    >
      <Avatar name={client.full_name} size="lg" />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold text-titre">{client.full_name}</span>
        <span className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-texte-attenue">
          <span className="inline-flex items-center gap-1">
            <IconBase name="phone" size={13} /> {client.phone}
          </span>
          <span className="inline-flex items-center gap-1">
            <IconBase name="bed" size={13} /> {reservationsLabel(client.reservations_count)}
          </span>
        </span>
      </span>
      <IconBase name="chevron-right" size={18} className="text-gray-400" />
    </button>
  )
}
