import { useState } from 'react'
import type { FormEvent } from 'react'

import { Button } from '../../components/ui/Button'
import { Checkbox } from '../../components/ui/Checkbox'
import { Field } from '../../components/ui/Field'
import { FormError } from '../../components/ui/FormError'
import { Input } from '../../components/ui/Input'
import { ModalBase } from '../../components/ui/ModalBase'
import { PasswordInput } from '../../components/ui/PasswordInput'
import { ApiError } from '../../services/api/client'
import type { RoleItem } from '../../services/api/roles'
import { createUser, updateUser } from '../../services/api/users'
import type { UserItem } from '../../services/api/users'

type UserFormModalProps = {
  user: UserItem | null
  roles: RoleItem[]
  onClose: () => void
  onSaved: (message: string) => void
}

type Errors = {
  name?: string
  username?: string
  email?: string
  roles?: string
  password?: string
  general?: string
}

/**
 * Fenêtre de création / modification d'un compte (DEC-012, DESIGN.md §7).
 * Le composant est monté à l'ouverture : l'état est initialisé depuis le compte.
 */
export function UserFormModal({ user, roles, onClose, onSaved }: UserFormModalProps) {
  const isEdit = user !== null
  const [name, setName] = useState(user?.name ?? '')
  const [username, setUsername] = useState(user?.username ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [selectedRoles, setSelectedRoles] = useState<string[]>(
    user?.roles.map((role) => role.code) ?? [],
  )
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [submitting, setSubmitting] = useState(false)

  const toggleRole = (code: string) => {
    setSelectedRoles((current) =>
      current.includes(code) ? current.filter((element) => element !== code) : [...current, code],
    )
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitting(true)
    setErrors({})

    const trimmedEmail = email.trim()
    const common = {
      name: name.trim(),
      username: username.trim(),
      email: trimmedEmail === '' ? null : trimmedEmail,
      roles: selectedRoles,
    }

    try {
      if (isEdit && user !== null) {
        await updateUser(user.id, common)
        onSaved('Compte modifié.')
      } else {
        await createUser({ ...common, password, password_confirmation: confirmation })
        onSaved('Compte créé : mot de passe temporaire à changer à la première connexion.')
      }
    } catch (error) {
      if (error instanceof ApiError) {
        const hasFieldErrors = Object.keys(error.errors).length > 0
        setErrors({
          name: error.fieldError('name') ?? undefined,
          username: error.fieldError('username') ?? undefined,
          email: error.fieldError('email') ?? undefined,
          roles: error.fieldError('roles') ?? error.fieldError('roles.0') ?? undefined,
          password:
            error.fieldError('password') ?? error.fieldError('password_confirmation') ?? undefined,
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
      title={isEdit ? 'Modifier le compte' : 'Nouveau compte'}
      subtitle={
        isEdit
          ? `Compte « ${user?.username ?? ''} »`
          : 'Le compte devra changer son mot de passe à la première connexion.'
      }
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Annuler
          </Button>
          <Button type="submit" form="user-form" loading={submitting}>
            {isEdit ? 'Enregistrer' : 'Créer le compte'}
          </Button>
        </>
      }
    >
      <form id="user-form" onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2" noValidate>
        <div className="sm:col-span-2">
          <FormError message={errors.general ?? null} />
        </div>

        <Field label="Nom" htmlFor="user-name" error={errors.name ?? null} required>
          <Input
            id="user-name"
            required
            value={name}
            invalid={Boolean(errors.name)}
            describedBy={errors.name ? 'user-name-error' : undefined}
            onChange={(event) => setName(event.target.value)}
          />
        </Field>

        <Field
          label="Nom d'utilisateur"
          htmlFor="user-username"
          error={errors.username ?? null}
          required
        >
          <Input
            id="user-username"
            required
            autoComplete="off"
            value={username}
            invalid={Boolean(errors.username)}
            describedBy={errors.username ? 'user-username-error' : undefined}
            onChange={(event) => setUsername(event.target.value)}
          />
        </Field>

        <Field label="E-mail (facultatif)" htmlFor="user-email" error={errors.email ?? null}>
          <Input
            id="user-email"
            type="email"
            autoComplete="off"
            value={email}
            invalid={Boolean(errors.email)}
            describedBy={errors.email ? 'user-email-error' : undefined}
            onChange={(event) => setEmail(event.target.value)}
          />
        </Field>

        <fieldset className="sm:col-span-2">
          <legend className="mb-2 text-sm font-medium text-titre">Rôles</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {roles.map((role) => (
              <Checkbox
                key={role.code}
                label={role.label}
                checked={selectedRoles.includes(role.code)}
                onChange={() => toggleRole(role.code)}
              />
            ))}
          </div>
          {errors.roles !== undefined && (
            <p className="mt-1 text-sm text-error-600 dark:text-error-700">{errors.roles}</p>
          )}
        </fieldset>

        {!isEdit && (
          <>
            <Field
              label="Mot de passe temporaire"
              htmlFor="user-password"
              error={errors.password ?? null}
              required
              hint="10 caractères minimum."
            >
              <PasswordInput
                id="user-password"
                autoComplete="new-password"
                required
                value={password}
                invalid={Boolean(errors.password)}
                describedBy={errors.password ? 'user-password-error' : undefined}
                onChange={(event) => setPassword(event.target.value)}
              />
            </Field>

            <Field label="Confirmation" htmlFor="user-password-confirm" required>
              <PasswordInput
                id="user-password-confirm"
                autoComplete="new-password"
                required
                value={confirmation}
                onChange={(event) => setConfirmation(event.target.value)}
              />
            </Field>
          </>
        )}
      </form>
    </ModalBase>
  )
}
