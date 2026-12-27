import { useState } from 'react'
import type { FormEvent } from 'react'

import { Button } from '../../components/ui/Button'
import { Field } from '../../components/ui/Field'
import { FormError } from '../../components/ui/FormError'
import { Input } from '../../components/ui/Input'
import { ModalBase } from '../../components/ui/ModalBase'
import { Textarea } from '../../components/ui/Textarea'
import { ApiError } from '../../services/api/client'
import { createClient, updateClient } from '../../services/api/clients'
import type { ClientItem } from '../../services/api/clients'

type ClientFormModalProps = {
  client: ClientItem | null
  onClose: () => void
  onSaved: (message: string) => void
}

type Errors = {
  last_name?: string
  phone?: string
  first_name?: string
  email?: string
  address?: string
  identity_document_type?: string
  identity_document_number?: string
  notes?: string
  general?: string
}

/**
 * Fenêtre de création / modification d'une fiche client (DEC-021, DEC-022) :
 * nom et téléphone obligatoires, le reste facultatif.
 */
export function ClientFormModal({ client, onClose, onSaved }: ClientFormModalProps) {
  const isEdit = client !== null
  const [lastName, setLastName] = useState(client?.last_name ?? '')
  const [firstName, setFirstName] = useState(client?.first_name ?? '')
  const [phone, setPhone] = useState(client?.phone ?? '')
  const [email, setEmail] = useState(client?.email ?? '')
  const [address, setAddress] = useState(client?.address ?? '')
  const [documentType, setDocumentType] = useState(client?.identity_document_type ?? '')
  const [documentNumber, setDocumentNumber] = useState(client?.identity_document_number ?? '')
  const [notes, setNotes] = useState(client?.notes ?? '')
  const [errors, setErrors] = useState<Errors>({})
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitting(true)
    setErrors({})

    const clean = (value: string) => {
      const trimmed = value.trim()
      return trimmed === '' ? null : trimmed
    }

    const payload = {
      last_name: lastName.trim(),
      phone: phone.trim(),
      first_name: clean(firstName),
      email: clean(email),
      address: clean(address),
      identity_document_type: clean(documentType),
      identity_document_number: clean(documentNumber),
      notes: clean(notes),
    }

    try {
      if (isEdit && client !== null) {
        await updateClient(client.id, payload)
        onSaved('Client modifié.')
      } else {
        await createClient(payload)
        onSaved('Client créé.')
      }
    } catch (error) {
      if (error instanceof ApiError) {
        const hasFieldErrors = Object.keys(error.errors).length > 0
        setErrors({
          last_name: error.fieldError('last_name') ?? undefined,
          phone: error.fieldError('phone') ?? undefined,
          first_name: error.fieldError('first_name') ?? undefined,
          email: error.fieldError('email') ?? undefined,
          address: error.fieldError('address') ?? undefined,
          identity_document_type: error.fieldError('identity_document_type') ?? undefined,
          identity_document_number: error.fieldError('identity_document_number') ?? undefined,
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
      title={isEdit ? 'Modifier le client' : 'Nouveau client'}
      subtitle={isEdit ? `Fiche de ${client?.full_name ?? ''}` : 'Nom et téléphone obligatoires.'}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Annuler
          </Button>
          <Button type="submit" form="client-form" loading={submitting}>
            {isEdit ? 'Enregistrer' : 'Créer le client'}
          </Button>
        </>
      }
    >
      <form
        id="client-form"
        onSubmit={handleSubmit}
        className="grid gap-4 sm:grid-cols-2"
        noValidate
      >
        <div className="sm:col-span-2">
          <FormError message={errors.general ?? null} />
        </div>

        <Field label="Nom" htmlFor="client-last-name" error={errors.last_name ?? null} required>
          <Input
            id="client-last-name"
            required
            value={lastName}
            invalid={Boolean(errors.last_name)}
            describedBy={errors.last_name ? 'client-last-name-error' : undefined}
            onChange={(event) => setLastName(event.target.value)}
          />
        </Field>

        <Field label="Prénom" htmlFor="client-first-name" error={errors.first_name ?? null}>
          <Input
            id="client-first-name"
            value={firstName}
            invalid={Boolean(errors.first_name)}
            describedBy={errors.first_name ? 'client-first-name-error' : undefined}
            onChange={(event) => setFirstName(event.target.value)}
          />
        </Field>

        <Field label="Téléphone" htmlFor="client-phone" error={errors.phone ?? null} required>
          <Input
            id="client-phone"
            type="tel"
            required
            value={phone}
            invalid={Boolean(errors.phone)}
            describedBy={errors.phone ? 'client-phone-error' : undefined}
            onChange={(event) => setPhone(event.target.value)}
          />
        </Field>

        <Field label="E-mail" htmlFor="client-email" error={errors.email ?? null}>
          <Input
            id="client-email"
            type="email"
            value={email}
            invalid={Boolean(errors.email)}
            describedBy={errors.email ? 'client-email-error' : undefined}
            onChange={(event) => setEmail(event.target.value)}
          />
        </Field>

        <div className="sm:col-span-2">
          <Field label="Adresse" htmlFor="client-address" error={errors.address ?? null}>
            <Input
              id="client-address"
              value={address}
              invalid={Boolean(errors.address)}
              describedBy={errors.address ? 'client-address-error' : undefined}
              onChange={(event) => setAddress(event.target.value)}
            />
          </Field>
        </div>

        <Field
          label="Type de pièce d'identité"
          htmlFor="client-document-type"
          error={errors.identity_document_type ?? null}
        >
          <Input
            id="client-document-type"
            placeholder="CNI, passeport…"
            value={documentType}
            invalid={Boolean(errors.identity_document_type)}
            describedBy={errors.identity_document_type ? 'client-document-type-error' : undefined}
            onChange={(event) => setDocumentType(event.target.value)}
          />
        </Field>

        <Field
          label="Numéro de pièce d'identité"
          htmlFor="client-document-number"
          error={errors.identity_document_number ?? null}
        >
          <Input
            id="client-document-number"
            value={documentNumber}
            invalid={Boolean(errors.identity_document_number)}
            describedBy={
              errors.identity_document_number ? 'client-document-number-error' : undefined
            }
            onChange={(event) => setDocumentNumber(event.target.value)}
          />
        </Field>

        <div className="sm:col-span-2">
          <Field label="Notes internes" htmlFor="client-notes" error={errors.notes ?? null}>
            <Textarea
              id="client-notes"
              value={notes}
              invalid={Boolean(errors.notes)}
              describedBy={errors.notes ? 'client-notes-error' : undefined}
              onChange={(event) => setNotes(event.target.value)}
            />
          </Field>
        </div>
      </form>
    </ModalBase>
  )
}
