import { useState } from 'react'
import type { FormEvent } from 'react'

import { Button } from '../../components/ui/Button'
import { Field } from '../../components/ui/Field'
import { FormError } from '../../components/ui/FormError'
import { ModalBase } from '../../components/ui/ModalBase'
import { PasswordInput } from '../../components/ui/PasswordInput'
import { ApiError } from '../../services/api/client'
import { resetUserPassword } from '../../services/api/users'
import type { UserItem } from '../../services/api/users'

type ResetPasswordModalProps = {
  user: UserItem
  onClose: () => void
  onSaved: (message: string) => void
}

/**
 * Réinitialisation du mot de passe d'un compte par l'administrateur (DEC-012).
 * Le composant est monté à l'ouverture de la fenêtre (état neuf à chaque fois).
 */
export function ResetPasswordModal({ user, onClose, onSaved }: ResetPasswordModalProps) {
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [fieldError, setFieldError] = useState<string | null>(null)
  const [generalError, setGeneralError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    setSubmitting(true)
    setFieldError(null)
    setGeneralError(null)

    try {
      await resetUserPassword(user.id, { password, password_confirmation: confirmation })
      onSaved(`Mot de passe réinitialisé pour « ${user.username} ».`)
    } catch (error) {
      if (error instanceof ApiError) {
        const erreurChamp =
          error.fieldError('password') ?? error.fieldError('password_confirmation')
        if (erreurChamp !== null) {
          setFieldError(erreurChamp)
        } else {
          setGeneralError(error.message)
        }
      } else {
        setGeneralError('Une erreur inattendue est survenue. Veuillez réessayer.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <ModalBase
      open
      onClose={onClose}
      title="Réinitialiser le mot de passe"
      subtitle={`Compte « ${user.username} »`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Annuler
          </Button>
          <Button type="submit" form="reset-password-form" loading={submitting}>
            Réinitialiser le mot de passe
          </Button>
        </>
      }
    >
      <form
        id="reset-password-form"
        onSubmit={handleSubmit}
        className="flex flex-col gap-4"
        noValidate
      >
        <FormError message={generalError} />

        <p className="rounded-lg border border-warning-500 bg-warning-50 p-3 text-sm text-warning-700">
          Le compte devra changer ce mot de passe à sa prochaine connexion et ses sessions en cours
          seront fermées.
        </p>

        <Field
          label="Nouveau mot de passe temporaire"
          htmlFor="reset-password"
          error={fieldError}
          required
          hint="10 caractères minimum."
        >
          <PasswordInput
            id="reset-password"
            autoComplete="new-password"
            required
            value={password}
            invalid={fieldError !== null}
            describedBy={fieldError !== null ? 'reset-password-error' : undefined}
            onChange={(event) => setPassword(event.target.value)}
          />
        </Field>

        <Field label="Confirmation" htmlFor="reset-password-confirm" required>
          <PasswordInput
            id="reset-password-confirm"
            autoComplete="new-password"
            required
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
          />
        </Field>
      </form>
    </ModalBase>
  )
}
