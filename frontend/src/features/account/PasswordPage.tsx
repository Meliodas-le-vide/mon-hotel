import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router'

import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Field } from '../../components/ui/Field'
import { FormError } from '../../components/ui/FormError'
import { PageHeader } from '../../components/ui/PageHeader'
import { PasswordInput } from '../../components/ui/PasswordInput'
import { useToast } from '../../components/ui/toastContext'
import { ApiError } from '../../services/api/client'
import { useAuth } from '../auth/authContext'

type FormErrors = {
  current?: string | null
  password?: string | null
  general?: string | null
}

/** Écran « Mon mot de passe » (DEC-012) : imposé à la première connexion. */
export function PasswordPage() {
  const { user, changePassword } = useAuth()
  const navigate = useNavigate()
  const { notify } = useToast()

  const [currentPassword, setCurrentPassword] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitting(true)
    setErrors({})

    try {
      await changePassword({
        current_password: currentPassword,
        password,
        password_confirmation: confirmation,
      })
      notify('Mot de passe modifié.')
      navigate('/app', { replace: true })
    } catch (error) {
      if (error instanceof ApiError) {
        const hasFieldErrors = Object.keys(error.errors).length > 0
        setErrors({
          current: error.fieldError('current_password'),
          password: error.fieldError('password') ?? error.fieldError('password_confirmation'),
          general: hasFieldErrors ? null : error.message,
        })
      } else {
        setErrors({ general: 'Une erreur inattendue est survenue. Veuillez réessayer.' })
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section aria-labelledby="password-title">
      <PageHeader
        title="Mon mot de passe"
        subtitle="Choisissez un mot de passe d'au moins 10 caractères."
      />

      {user?.must_change_password === true && (
        <div
          role="status"
          className="mb-6 rounded-xl border border-warning-500 bg-warning-50 p-4 text-sm text-warning-700"
        >
          Changement obligatoire à la première connexion : choisissez un nouveau mot de passe pour
          accéder aux autres écrans.
        </div>
      )}

      <Card className="max-w-xl">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <FormError message={errors.general ?? null} />

          <Field
            label="Mot de passe actuel"
            htmlFor="password-current"
            error={errors.current ?? null}
            required
            hint="Le mot de passe qui vous a été communiqué, ou celui que vous utilisez actuellement."
          >
            <PasswordInput
              id="password-current"
              autoComplete="current-password"
              required
              value={currentPassword}
              invalid={Boolean(errors.current)}
              describedBy={errors.current ? 'password-current-error' : undefined}
              onChange={(event) => setCurrentPassword(event.target.value)}
            />
          </Field>

          <Field
            label="Nouveau mot de passe"
            htmlFor="password-new"
            error={errors.password ?? null}
            required
            hint="10 caractères minimum."
          >
            <PasswordInput
              id="password-new"
              autoComplete="new-password"
              required
              value={password}
              invalid={Boolean(errors.password)}
              describedBy={errors.password ? 'password-new-error' : undefined}
              onChange={(event) => setPassword(event.target.value)}
            />
          </Field>

          <Field label="Confirmation du nouveau mot de passe" htmlFor="password-confirm" required>
            <PasswordInput
              id="password-confirm"
              autoComplete="new-password"
              required
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
            />
          </Field>

          <div>
            <Button type="submit" loading={submitting}>
              Enregistrer le mot de passe
            </Button>
          </div>
        </form>
      </Card>
    </section>
  )
}
