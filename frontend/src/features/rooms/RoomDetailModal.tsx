import { useState } from 'react'
import type { FormEvent } from 'react'

import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Field } from '../../components/ui/Field'
import { FormError } from '../../components/ui/FormError'
import { Input } from '../../components/ui/Input'
import { ModalBase } from '../../components/ui/ModalBase'
import { useToast } from '../../components/ui/toastContext'
import { ApiError } from '../../services/api/client'
import { changeRoomStatus, updateRoom } from '../../services/api/rooms'
import type { RoomItem, RoomStatus } from '../../services/api/rooms'
import { formatFcfa } from '../../utils/currency'
import { MANUAL_ROOM_STATUSES, OCCUPIED_STATE_MESSAGE, ROOM_STATUS_META } from './roomStatus'

type RoomDetailModalProps = {
  room: RoomItem
  canChangeStatus: boolean
  canManage: boolean
  onClose: () => void
  onUpdated: (room: RoomItem) => void
}

const ERREUR_INATTENDUE = 'Une erreur inattendue est survenue. Veuillez réessayer.'

/**
 * Fenêtre d'une chambre (DESIGN.md §6.1, DEC-016, DEC-017) :
 * - changement d'état en un clic, sans confirmation supplémentaire ;
 * - « Occupée » n'est jamais proposé et une chambre occupée n'offre aucun
 *   changement d'état manuel ;
 * - renommage visible uniquement avec la permission `rooms.manage`
 *   (la réception ne le voit donc jamais).
 */
export function RoomDetailModal({
  room,
  canChangeStatus,
  canManage,
  onClose,
  onUpdated,
}: RoomDetailModalProps) {
  const { notify } = useToast()

  const [statusBusy, setStatusBusy] = useState<RoomStatus | null>(null)
  const [statusError, setStatusError] = useState<string | null>(null)
  const [name, setName] = useState(room.name)
  const [nameError, setNameError] = useState<string | null>(null)
  const [renameBusy, setRenameBusy] = useState(false)

  const meta = ROOM_STATUS_META[room.operational_status]
  const occupied = room.operational_status === 'occupee'
  const statusesLocked = !canChangeStatus || occupied || statusBusy !== null

  const subtitle =
    room.category !== null
      ? [
          room.category.name,
          room.night_rate !== null ? `nuit : ${formatFcfa(room.night_rate)}` : null,
        ]
          .filter((part) => part !== null)
          .join(' — ')
      : undefined

  const handleStatus = async (next: RoomStatus) => {
    setStatusBusy(next)
    setStatusError(null)

    try {
      const updated = await changeRoomStatus(room.id, next)
      onUpdated(updated)
      notify(
        `État de la chambre « ${updated.name} » : ${ROOM_STATUS_META[updated.operational_status].label}.`,
      )
    } catch (err) {
      setStatusError(
        err instanceof ApiError ? (err.fieldError('status') ?? err.message) : ERREUR_INATTENDUE,
      )
    } finally {
      setStatusBusy(null)
    }
  }

  const handleRename = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = name.trim()

    if (trimmed === '') {
      setNameError('Le nom de la chambre est obligatoire.')
      return
    }

    if (trimmed === room.name) {
      return
    }

    setRenameBusy(true)
    setNameError(null)

    try {
      const updated = await updateRoom(room.id, { name: trimmed })
      onUpdated(updated)
      setName(updated.name)
      notify(`Chambre renommée : « ${updated.name} ».`)
    } catch (err) {
      setNameError(
        err instanceof ApiError ? (err.fieldError('name') ?? err.message) : ERREUR_INATTENDUE,
      )
    } finally {
      setRenameBusy(false)
    }
  }

  return (
    <ModalBase
      open
      onClose={onClose}
      title={room.name}
      subtitle={subtitle}
      size="md"
      footer={
        <Button variant="secondary" onClick={onClose}>
          Fermer la fenêtre
        </Button>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-texte-attenue">État actuel :</span>
          <Badge tone={meta.tone} dot>
            {meta.label}
          </Badge>
          {!room.is_active && <Badge tone="gray">Chambre désactivée</Badge>}
        </div>

        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-titre">Changer l&apos;état</h3>

          {occupied && (
            <p className="rounded-lg border border-bordure bg-gray-50 p-3 text-sm text-texte">
              {OCCUPIED_STATE_MESSAGE}
            </p>
          )}

          {!occupied && !canChangeStatus && (
            <p className="text-sm text-texte-attenue">
              Vous n&apos;avez pas la permission de changer l&apos;état d&apos;une chambre.
            </p>
          )}

          <div className="grid gap-2 sm:grid-cols-3">
            {MANUAL_ROOM_STATUSES.map((status) => {
              const statusMeta = ROOM_STATUS_META[status]
              const current = room.operational_status === status

              return (
                <Button
                  key={status}
                  variant={current ? statusMeta.buttonVariant : 'secondary'}
                  icon={statusMeta.icon}
                  loading={statusBusy === status}
                  disabled={statusesLocked || current}
                  aria-pressed={current}
                  onClick={() => {
                    void handleStatus(status)
                  }}
                >
                  {statusMeta.label}
                </Button>
              )
            })}
          </div>

          <FormError message={statusError} />
        </div>

        {canManage && (
          <form
            onSubmit={(event) => {
              void handleRename(event)
            }}
            aria-label="Renommer la chambre"
            className="space-y-3 border-t border-bordure pt-4"
          >
            <h3 className="text-sm font-semibold text-titre">Renommer la chambre</h3>
            <Field
              label="Nouveau nom"
              htmlFor="room-name"
              error={nameError}
              hint="Nom unique : accents et apostrophes sont conservés."
            >
              <Input
                id="room-name"
                value={name}
                maxLength={100}
                invalid={nameError !== null}
                describedBy={nameError !== null ? 'room-name-error' : undefined}
                onChange={(event) => setName(event.target.value)}
              />
            </Field>
            <Button type="submit" variant="secondary" icon="check" loading={renameBusy}>
              Enregistrer le nom
            </Button>
          </form>
        )}
      </div>
    </ModalBase>
  )
}
