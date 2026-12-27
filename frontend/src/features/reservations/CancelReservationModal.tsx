import { useState } from 'react'
import type { FormEvent } from 'react'

import { Button } from '../../components/ui/Button'
import { Field } from '../../components/ui/Field'
import { FormError } from '../../components/ui/FormError'
import { Input } from '../../components/ui/Input'
import { ModalBase } from '../../components/ui/ModalBase'
import { ApiError } from '../../services/api/client'
import { cancelReservation } from '../../services/api/reservations'
import type { ReservationItem } from '../../services/api/reservations'

type CancelReservationModalProps = {
  reservation: ReservationItem
  onClose: () => void
  onCancelled: (message: string) => void
}

/**
 * Annulation d'une réservation (DEC-021, DEC-022) : sans frais, motif
 * facultatif, la ligne est conservée dans l'historique.
 */
export function CancelReservationModal({
  reservation,
  onClose,
  onCancelled,
}: CancelReservationModalProps) {
  const [reason, setReason] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setBusy(true)
    setError(null)

    try {
      await cancelReservation(reservation.id, reason.trim())
      onCancelled(`Réservation « ${reservation.reference} » annulée.`)
    } catch (err) {
      setError(
        err instanceof ApiError
          ? (err.fieldError('status') ?? err.message)
          : 'Une erreur inattendue est survenue. Veuillez réessayer.',
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <ModalBase
      open
      onClose={onClose}
      title="Annuler la réservation"
      subtitle={`Réservation ${reservation.reference} — ${reservation.client.full_name}`}
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={busy}>
            Retour
          </Button>
          <Button type="submit" form="cancel-reservation-form" variant="danger" loading={busy}>
            Confirmer l&apos;annulation
          </Button>
        </>
      }
    >
      <form id="cancel-reservation-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
        <p className="text-sm text-texte">
          L&apos;annulation est sans frais. La réservation est conservée dans l&apos;historique avec
          le statut « Annulée » et la chambre redevient disponible.
        </p>
        <Field label="Motif de l'annulation (facultatif)" htmlFor="cancel-reason">
          <Input
            id="cancel-reason"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          />
        </Field>
        <FormError message={error} />
      </form>
    </ModalBase>
  )
}
