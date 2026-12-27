import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'

import { Button } from '../../components/ui/Button'
import { Field } from '../../components/ui/Field'
import { FormError } from '../../components/ui/FormError'
import { Input } from '../../components/ui/Input'
import { ModalBase } from '../../components/ui/ModalBase'
import { Select } from '../../components/ui/Select'
import { Textarea } from '../../components/ui/Textarea'
import { useToast } from '../../components/ui/toastContext'
import { ApiError } from '../../services/api/client'
import { createClient, listClients } from '../../services/api/clients'
import type { ClientItem } from '../../services/api/clients'
import {
  createReservation,
  getAvailability,
  updateReservation,
} from '../../services/api/reservations'
import type { AvailabilityRoom, ReservationItem } from '../../services/api/reservations'
import { formatFcfa } from '../../utils/currency'
import { toApiDateTime, toLocalDateTimeInput } from '../../utils/date'
import { computeNightEstimate, nightRangeFrom } from './estimate'

type ReservationFormModalProps = {
  reservation: ReservationItem | null
  onClose: () => void
  onSaved: (message: string, warnings: string[]) => void
}

type Errors = {
  client_id?: string
  room_id?: string
  expected_arrival_at?: string
  expected_departure_at?: string
  notes?: string
  general?: string
}

type NewClientErrors = {
  last_name?: string
  phone?: string
  first_name?: string
  email?: string
  general?: string
}

type AvailabilityState = { key: string; rooms: AvailabilityRoom[] | null; error: string | null }

const cleanText = (value: string): string | null => {
  const trimmed = value.trim()
  return trimmed === '' ? null : trimmed
}

const syntheticRoom = (reservation: ReservationItem): AvailabilityRoom => ({
  id: reservation.room.id,
  name: reservation.room.name,
  category: reservation.room.category,
  floor_or_area: '',
  operational_status: 'libre',
  operational_status_label: 'Libre',
  night_rate: null,
  available: true,
  warning: null,
})

/**
 * Fenêtre de création / modification d'une réservation (DEC-021, DEC-022) :
 * client (créable sans quitter le formulaire), bouton « Nuit » (22h → 12h le
 * lendemain), chambres disponibles uniquement, montant estimé pour la Nuit.
 */
export function ReservationFormModal({ reservation, onClose, onSaved }: ReservationFormModalProps) {
  const isEdit = reservation !== null
  const { notify } = useToast()

  const [clientId, setClientId] = useState<number | ''>(reservation?.client.id ?? '')
  const [clientSearch, setClientSearch] = useState('')
  const [clients, setClients] = useState<ClientItem[]>([])
  const [clientsError, setClientsError] = useState<string | null>(null)
  const [showNewClient, setShowNewClient] = useState(false)
  const [newLastName, setNewLastName] = useState('')
  const [newFirstName, setNewFirstName] = useState('')
  const [newPhone, setNewPhone] = useState('')
  const [newEmail, setNewEmail] = useState('')
  const [newClientErrors, setNewClientErrors] = useState<NewClientErrors>({})
  const [newClientBusy, setNewClientBusy] = useState(false)
  const [arrival, setArrival] = useState(
    reservation === null ? '' : toLocalDateTimeInput(reservation.expected_arrival_at),
  )
  const [departure, setDeparture] = useState(
    reservation === null ? '' : toLocalDateTimeInput(reservation.expected_departure_at),
  )
  const [availabilityState, setAvailabilityState] = useState<AvailabilityState | null>(null)
  const [roomId, setRoomId] = useState<number | ''>(reservation?.room.id ?? '')
  const [notes, setNotes] = useState(reservation?.notes ?? '')
  const [errors, setErrors] = useState<Errors>({})
  const [submitting, setSubmitting] = useState(false)

  const datesValid =
    arrival !== '' &&
    departure !== '' &&
    new Date(departure).getTime() > new Date(arrival).getTime()
  const requestKey = datesValid ? `${arrival}|${departure}` : null
  const availabilityLoading =
    requestKey !== null && (availabilityState === null || availabilityState.key !== requestKey)
  const availability =
    requestKey !== null && availabilityState?.key === requestKey ? availabilityState.rooms : null
  const availabilityError =
    requestKey !== null && availabilityState?.key === requestKey ? availabilityState.error : null

  useEffect(() => {
    let active = true

    listClients({ search: clientSearch.trim() })
      .then((result) => {
        if (active) {
          setClients(result.data)
          setClientsError(null)
        }
      })
      .catch(() => {
        if (active) {
          setClientsError('Impossible de charger les clients.')
        }
      })

    return () => {
      active = false
    }
  }, [clientSearch])

  useEffect(() => {
    if (requestKey === null) {
      return
    }

    let active = true
    const currentKey = requestKey

    getAvailability(toApiDateTime(arrival), toApiDateTime(departure))
      .then((rooms) => {
        if (!active) {
          return
        }
        setAvailabilityState({ key: currentKey, rooms, error: null })
        setRoomId((current) => {
          if (current === '') {
            return current
          }
          const available = rooms.some((room) => room.id === current && room.available)
          const isCurrentEditRoom = reservation !== null && reservation.room.id === current
          return available || isCurrentEditRoom ? current : ''
        })
      })
      .catch((err: unknown) => {
        if (!active) {
          return
        }
        setAvailabilityState({
          key: currentKey,
          rooms: null,
          error:
            err instanceof ApiError
              ? err.message
              : 'Impossible de vérifier la disponibilité des chambres.',
        })
      })

    return () => {
      active = false
    }
  }, [requestKey, arrival, departure, reservation])

  const availableRooms = (availability ?? []).filter((room) => room.available)
  const roomOptions =
    reservation !== null && !availableRooms.some((room) => room.id === reservation.room.id)
      ? [syntheticRoom(reservation), ...availableRooms]
      : availableRooms
  const selectedRoom = roomOptions.find((room) => room.id === roomId) ?? null
  const estimate = computeNightEstimate(arrival, departure, selectedRoom?.night_rate ?? null)

  const handleNight = () => {
    const range = nightRangeFrom(arrival)
    setArrival(range.arrival)
    setDeparture(range.departure)
  }

  const handleCreateClient = async () => {
    setNewClientBusy(true)
    setNewClientErrors({})

    try {
      const created = await createClient({
        last_name: newLastName.trim(),
        phone: newPhone.trim(),
        first_name: cleanText(newFirstName),
        email: cleanText(newEmail),
      })
      setClients((current) => [created, ...current.filter((client) => client.id !== created.id)])
      setClientId(created.id)
      setShowNewClient(false)
      setNewLastName('')
      setNewFirstName('')
      setNewPhone('')
      setNewEmail('')
      setErrors((current) => ({ ...current, client_id: undefined }))
      notify(`Client « ${created.full_name} » créé et sélectionné.`)
    } catch (error) {
      if (error instanceof ApiError) {
        const hasFieldErrors = Object.keys(error.errors).length > 0
        setNewClientErrors({
          last_name: error.fieldError('last_name') ?? undefined,
          phone: error.fieldError('phone') ?? undefined,
          first_name: error.fieldError('first_name') ?? undefined,
          email: error.fieldError('email') ?? undefined,
          general: hasFieldErrors ? undefined : error.message,
        })
      } else {
        setNewClientErrors({ general: 'Une erreur inattendue est survenue. Veuillez réessayer.' })
      }
    } finally {
      setNewClientBusy(false)
    }
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors: Errors = {}

    if (clientId === '') {
      nextErrors.client_id = 'Choisissez un client.'
    }
    if (roomId === '') {
      nextErrors.room_id = 'Choisissez une chambre disponible.'
    }
    if (arrival === '') {
      nextErrors.expected_arrival_at = "La date et l'heure d'arrivée sont obligatoires."
    }
    if (departure === '') {
      nextErrors.expected_departure_at = "La date et l'heure de départ sont obligatoires."
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setSubmitting(true)
    setErrors({})

    const payload = {
      client_id: clientId as number,
      room_id: roomId as number,
      expected_arrival_at: toApiDateTime(arrival),
      expected_departure_at: toApiDateTime(departure),
      notes: cleanText(notes),
    }

    try {
      if (isEdit && reservation !== null) {
        const result = await updateReservation(reservation.id, payload)
        onSaved(`Réservation « ${result.data.reference} » modifiée.`, result.warnings)
      } else {
        const result = await createReservation(payload)
        onSaved(`Réservation « ${result.data.reference} » créée.`, result.warnings)
      }
    } catch (error) {
      if (error instanceof ApiError) {
        const hasFieldErrors = Object.keys(error.errors).length > 0
        setErrors({
          client_id: error.fieldError('client_id') ?? undefined,
          room_id: error.fieldError('room_id') ?? undefined,
          expected_arrival_at: error.fieldError('expected_arrival_at') ?? undefined,
          expected_departure_at: error.fieldError('expected_departure_at') ?? undefined,
          notes: error.fieldError('notes') ?? undefined,
          general: hasFieldErrors ? undefined : error.message,
        })
      } else {
        setErrors({ general: 'Une erreur inattendue est survenue. Veuillez réessayer.' })
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <ModalBase
      open
      onClose={onClose}
      title={isEdit ? 'Modifier la réservation' : 'Nouvelle réservation'}
      subtitle={
        isEdit
          ? `Réservation ${reservation?.reference ?? ''}`
          : 'Une chambre par réservation ; seules les chambres disponibles sont proposées.'
      }
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Annuler
          </Button>
          <Button type="submit" form="reservation-form" loading={submitting}>
            {isEdit ? 'Enregistrer' : 'Créer la réservation'}
          </Button>
        </>
      }
    >
      <form id="reservation-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
        <FormError message={errors.general ?? null} />

        <div className="space-y-3 rounded-xl border border-bordure p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-titre">Client</h3>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              icon="plus"
              aria-expanded={showNewClient}
              onClick={() => setShowNewClient((value) => !value)}
            >
              Nouveau client
            </Button>
          </div>

          {showNewClient && (
            <div
              role="group"
              aria-label="Nouveau client"
              className="grid gap-3 rounded-lg bg-gray-50 p-3 sm:grid-cols-2"
            >
              <div className="sm:col-span-2">
                <FormError message={newClientErrors.general ?? null} />
              </div>
              <Field
                label="Nom"
                htmlFor="new-client-last-name"
                error={newClientErrors.last_name ?? null}
                required
              >
                <Input
                  id="new-client-last-name"
                  required
                  value={newLastName}
                  invalid={Boolean(newClientErrors.last_name)}
                  describedBy={newClientErrors.last_name ? 'new-client-last-name-error' : undefined}
                  onChange={(event) => setNewLastName(event.target.value)}
                />
              </Field>
              <Field label="Prénom" htmlFor="new-client-first-name">
                <Input
                  id="new-client-first-name"
                  value={newFirstName}
                  onChange={(event) => setNewFirstName(event.target.value)}
                />
              </Field>
              <Field
                label="Téléphone"
                htmlFor="new-client-phone"
                error={newClientErrors.phone ?? null}
                required
              >
                <Input
                  id="new-client-phone"
                  type="tel"
                  required
                  value={newPhone}
                  invalid={Boolean(newClientErrors.phone)}
                  describedBy={newClientErrors.phone ? 'new-client-phone-error' : undefined}
                  onChange={(event) => setNewPhone(event.target.value)}
                />
              </Field>
              <Field
                label="E-mail"
                htmlFor="new-client-email"
                error={newClientErrors.email ?? null}
              >
                <Input
                  id="new-client-email"
                  type="email"
                  value={newEmail}
                  invalid={Boolean(newClientErrors.email)}
                  describedBy={newClientErrors.email ? 'new-client-email-error' : undefined}
                  onChange={(event) => setNewEmail(event.target.value)}
                />
              </Field>
              <div className="flex flex-wrap gap-2 sm:col-span-2">
                <Button
                  type="button"
                  size="sm"
                  loading={newClientBusy}
                  onClick={() => {
                    void handleCreateClient()
                  }}
                >
                  Créer et sélectionner
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={newClientBusy}
                  onClick={() => setShowNewClient(false)}
                >
                  Fermer
                </Button>
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Rechercher un client" htmlFor="reservation-client-search">
              <Input
                id="reservation-client-search"
                placeholder="Nom, téléphone"
                value={clientSearch}
                onChange={(event) => setClientSearch(event.target.value)}
              />
            </Field>
            <Field
              label="Client"
              htmlFor="reservation-client"
              error={errors.client_id ?? null}
              hint={clientsError ?? undefined}
              required
            >
              <Select
                id="reservation-client"
                value={clientId === '' ? '' : String(clientId)}
                invalid={Boolean(errors.client_id)}
                describedBy={errors.client_id ? 'reservation-client-error' : undefined}
                onChange={(event) =>
                  setClientId(event.target.value === '' ? '' : Number(event.target.value))
                }
              >
                <option value="">Choisir un client</option>
                {clients.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.full_name} — {client.phone}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        </div>

        <div className="space-y-3 rounded-xl border border-bordure p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-titre">Dates et heures</h3>
            <Button type="button" variant="secondary" size="sm" icon="moon" onClick={handleNight}>
              Nuit
            </Button>
          </div>
          <p className="text-xs text-texte-attenue">
            « Nuit » remplit 22h → 12h le lendemain ; les heures restent modifiables.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Arrivée"
              htmlFor="reservation-arrival"
              error={errors.expected_arrival_at ?? null}
              required
            >
              <Input
                id="reservation-arrival"
                type="datetime-local"
                value={arrival}
                invalid={Boolean(errors.expected_arrival_at)}
                describedBy={errors.expected_arrival_at ? 'reservation-arrival-error' : undefined}
                onChange={(event) => setArrival(event.target.value)}
              />
            </Field>
            <Field
              label="Départ"
              htmlFor="reservation-departure"
              error={errors.expected_departure_at ?? null}
              required
            >
              <Input
                id="reservation-departure"
                type="datetime-local"
                value={departure}
                invalid={Boolean(errors.expected_departure_at)}
                describedBy={
                  errors.expected_departure_at ? 'reservation-departure-error' : undefined
                }
                onChange={(event) => setDeparture(event.target.value)}
              />
            </Field>
          </div>
        </div>

        <div className="space-y-3 rounded-xl border border-bordure p-3">
          <h3 className="text-sm font-semibold text-titre">Chambre</h3>

          {!datesValid ? (
            <p className="text-sm text-texte-attenue">
              Choisissez d&apos;abord les dates et heures d&apos;arrivée et de départ : seules les
              chambres disponibles sont proposées.
            </p>
          ) : availabilityError !== null ? (
            <FormError message={availabilityError} />
          ) : availabilityLoading ? (
            <p role="status" className="text-sm text-texte-attenue">
              Recherche des chambres disponibles…
            </p>
          ) : (
            <>
              <Field
                label="Chambre disponible"
                htmlFor="reservation-room"
                error={errors.room_id ?? null}
                required
              >
                <Select
                  id="reservation-room"
                  value={roomId === '' ? '' : String(roomId)}
                  invalid={Boolean(errors.room_id)}
                  describedBy={errors.room_id ? 'reservation-room-error' : undefined}
                  onChange={(event) =>
                    setRoomId(event.target.value === '' ? '' : Number(event.target.value))
                  }
                >
                  <option value="">Choisir une chambre</option>
                  {roomOptions.map((room) => (
                    <option key={room.id} value={room.id}>
                      {room.name} — {room.category.name}
                    </option>
                  ))}
                </Select>
              </Field>
              {roomOptions.length === 0 && (
                <p className="text-sm text-texte-attenue">
                  Aucune chambre disponible sur cette période.
                </p>
              )}
              {selectedRoom?.warning !== null && selectedRoom?.warning !== undefined && (
                <p className="rounded-lg border border-warning-500 bg-warning-50 p-3 text-sm text-warning-700">
                  {selectedRoom.warning}
                </p>
              )}
            </>
          )}

          <p className="text-sm text-texte">
            Montant estimé (indicatif) :{' '}
            <span className="font-semibold text-titre">
              {estimate !== null ? formatFcfa(estimate) : 'À calculer'}
            </span>
          </p>
        </div>

        <Field label="Notes" htmlFor="reservation-notes" error={errors.notes ?? null}>
          <Textarea
            id="reservation-notes"
            value={notes}
            invalid={Boolean(errors.notes)}
            describedBy={errors.notes ? 'reservation-notes-error' : undefined}
            onChange={(event) => setNotes(event.target.value)}
          />
        </Field>
      </form>
    </ModalBase>
  )
}
