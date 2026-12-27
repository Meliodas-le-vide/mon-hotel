import { useCallback, useEffect, useState } from 'react'

import { Avatar } from '../../components/ui/Avatar'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { FormError } from '../../components/ui/FormError'
import { IconBase } from '../../components/ui/IconBase'
import { ModalBase } from '../../components/ui/ModalBase'
import { Skeleton } from '../../components/ui/Skeleton'
import { ApiError } from '../../services/api/client'
import { getClient } from '../../services/api/clients'
import type { ClientItem } from '../../services/api/clients'
import { formatShortDateTimeFr } from '../../utils/date'
import { RESERVATION_STATUS_META } from '../reservations/reservationStatus'
import { reservationsLabel } from './clientLabels'

type ClientDetailModalProps = {
  clientId: number
  onClose: () => void
  onEdit: (client: ClientItem) => void
}

function InfoLine({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <IconBase name={icon} size={16} className="mt-0.5 text-texte-attenue" />
      <div className="min-w-0">
        <dt className="text-xs text-texte-attenue">{label}</dt>
        <dd className="text-sm break-words text-texte">{value}</dd>
      </div>
    </div>
  )
}

/** Fiche client (DEC-022) : informations, notes et historique des réservations. */
export function ClientDetailModal({ clientId, onClose, onEdit }: ClientDetailModalProps) {
  const [client, setClient] = useState<ClientItem | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const reload = useCallback(() => {
    setLoading(true)
    setRefreshKey((value) => value + 1)
  }, [])

  useEffect(() => {
    let active = true

    getClient(clientId)
      .then((result) => {
        if (!active) {
          return
        }
        setClient(result)
        setError(null)
      })
      .catch((err: unknown) => {
        if (!active) {
          return
        }
        setError(err instanceof ApiError ? err.message : 'Impossible de charger la fiche client.')
      })
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [clientId, refreshKey])

  const documentLabel =
    client === null
      ? ''
      : [client.identity_document_type, client.identity_document_number]
          .filter((part): part is string => part !== null && part !== '')
          .join(' — ')

  return (
    <ModalBase
      open
      onClose={onClose}
      title="Fiche client"
      subtitle={client?.full_name}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Fermer la fenêtre
          </Button>
          {client !== null && (
            <Button icon="edit" onClick={() => onEdit(client)}>
              Modifier
            </Button>
          )}
        </>
      }
    >
      {loading ? (
        <div role="status" className="space-y-3">
          <span className="sr-only">Chargement de la fiche client…</span>
          <Skeleton className="h-16 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
        </div>
      ) : error !== null ? (
        <div className="space-y-3">
          <FormError message={error} />
          <Button variant="secondary" size="sm" onClick={reload}>
            Réessayer
          </Button>
        </div>
      ) : client !== null ? (
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <Avatar name={client.full_name} size="lg" />
            <div>
              <p className="text-lg font-semibold text-titre">{client.full_name}</p>
              <p className="text-sm text-texte-attenue">
                {reservationsLabel(client.reservations_count)}
              </p>
            </div>
          </div>

          <dl className="grid gap-4 sm:grid-cols-2">
            <InfoLine icon="phone" label="Téléphone" value={client.phone} />
            <InfoLine icon="mail" label="E-mail" value={client.email ?? 'Non renseigné'} />
            <InfoLine icon="home" label="Adresse" value={client.address ?? 'Non renseignée'} />
            <InfoLine
              icon="file-text"
              label="Pièce d'identité"
              value={documentLabel === '' ? 'Non renseignée' : documentLabel}
            />
          </dl>

          {client.notes !== null && client.notes !== '' && (
            <div>
              <h3 className="mb-1 text-xs font-semibold tracking-wider text-texte-attenue uppercase">
                Notes internes
              </h3>
              <p className="rounded-lg bg-gray-50 p-3 text-sm text-texte">{client.notes}</p>
            </div>
          )}

          <div>
            <h3 className="mb-2 text-xs font-semibold tracking-wider text-texte-attenue uppercase">
              Historique des réservations
            </h3>
            {client.reservations === undefined || client.reservations.length === 0 ? (
              <p className="text-sm text-texte-attenue">Aucune réservation pour ce client.</p>
            ) : (
              <ul className="divide-y divide-bordure-subtile">
                {client.reservations.map((reservation) => (
                  <li key={reservation.id} className="flex flex-wrap items-center gap-3 py-2.5">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-titre">
                        {reservation.reference} · {reservation.room.name}
                      </p>
                      <p className="text-xs text-texte-attenue">
                        {formatShortDateTimeFr(reservation.expected_arrival_at)} →{' '}
                        {formatShortDateTimeFr(reservation.expected_departure_at)}
                      </p>
                    </div>
                    <Badge tone={RESERVATION_STATUS_META[reservation.status].tone} dot>
                      {reservation.status_label}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ) : null}
    </ModalBase>
  )
}
