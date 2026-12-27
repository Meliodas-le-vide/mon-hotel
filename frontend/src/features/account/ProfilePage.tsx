import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router'

import { Avatar } from '../../components/ui/Avatar'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Field } from '../../components/ui/Field'
import { FormError } from '../../components/ui/FormError'
import { Input } from '../../components/ui/Input'
import { PageHeader } from '../../components/ui/PageHeader'
import { PasswordInput } from '../../components/ui/PasswordInput'
import { useToast } from '../../components/ui/toastContext'
import { ApiError } from '../../services/api/client'
import { useAuth } from '../auth/authContext'

type ProfileErrors = { email?: string | null; phone?: string | null; general?: string | null }
type PasswordErrors = {
  current?: string | null
  password?: string | null
  general?: string | null
}

/**
 * Écran « Mon profil » (DEC-021, DEC-022), inspiré de la page de paramètres de
 * la référence : e-mail et téléphone modifiables, nom et rôle en lecture seule,
 * changement du mot de passe. Imposé à la première connexion.
 */
export function ProfilePage() {
  const { user, changePassword, updateProfile } = useAuth()
  const navigate = useNavigate()
  const { notify } = useToast()

  const [email, setEmail] = useState(user?.email ?? '')
  const [phone, setPhone] = useState(user?.phone ?? '')
  const [profileErrors, setProfileErrors] = useState<ProfileErrors>({})
  const [savingProfile, setSavingProfile] = useState(false)

  const [currentPassword, setCurrentPassword] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [passwordErrors, setPasswordErrors] = useState<PasswordErrors>({})
  const [submittingPassword, setSubmittingPassword] = useState(false)

  const roleLabel = user?.roles.map((role) => role.label).join(', ') ?? ''

  const handleProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSavingProfile(true)
    setProfileErrors({})

    const trimmedEmail = email.trim()
    const trimmedPhone = phone.trim()

    try {
      await updateProfile({
        email: trimmedEmail === '' ? null : trimmedEmail,
        phone: trimmedPhone === '' ? null : trimmedPhone,
      })
      notify('Profil enregistré.')
    } catch (error) {
      if (error instanceof ApiError) {
        const hasFieldErrors = Object.keys(error.errors).length > 0
        setProfileErrors({
          email: error.fieldError('email'),
          phone: error.fieldError('phone'),
          general: hasFieldErrors ? null : error.message,
        })
      } else {
        setProfileErrors({ general: 'Une erreur inattendue est survenue. Veuillez réessayer.' })
      }
    } finally {
      setSavingProfile(false)
    }
  }

  const handlePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmittingPassword(true)
    setPasswordErrors({})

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
        setPasswordErrors({
          current: error.fieldError('current_password'),
          password: error.fieldError('password') ?? error.fieldError('password_confirmation'),
          general: hasFieldErrors ? null : error.message,
        })
      } else {
        setPasswordErrors({ general: 'Une erreur inattendue est survenue. Veuillez réessayer.' })
      }
    } finally {
      setSubmittingPassword(false)
    }
  }

  return (
    <section aria-labelledby="profile-title">
      <PageHeader
        title="Mon profil"
        subtitle="Vos informations personnelles et votre mot de passe."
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

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <div className="mb-5 flex items-center gap-4">
            <Avatar name={user?.name ?? '?'} size="lg" />
            <div className="min-w-0">
              <p className="truncate text-lg font-semibold text-titre">{user?.name}</p>
              <p className="truncate text-sm text-texte-attenue">{user?.username}</p>
              <div className="mt-1.5 flex flex-wrap gap-1">
                {user?.roles.map((role) => (
                  <Badge key={role.code} tone="brand">
                    {role.label}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          <form
            id="profile-form"
            onSubmit={handleProfile}
            className="flex flex-col gap-4"
            noValidate
          >
            <FormError message={profileErrors.general ?? null} />

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nom" htmlFor="profile-name" hint="Lecture seule.">
                <Input id="profile-name" value={user?.name ?? ''} disabled readOnly />
              </Field>
              <Field label="Rôle" htmlFor="profile-role" hint="Lecture seule.">
                <Input id="profile-role" value={roleLabel} disabled readOnly />
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="E-mail" htmlFor="profile-email" error={profileErrors.email ?? null}>
                <Input
                  id="profile-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  invalid={Boolean(profileErrors.email)}
                  describedBy={profileErrors.email ? 'profile-email-error' : undefined}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </Field>
              <Field label="Téléphone" htmlFor="profile-phone" error={profileErrors.phone ?? null}>
                <Input
                  id="profile-phone"
                  type="tel"
                  autoComplete="tel"
                  value={phone}
                  invalid={Boolean(profileErrors.phone)}
                  describedBy={profileErrors.phone ? 'profile-phone-error' : undefined}
                  onChange={(event) => setPhone(event.target.value)}
                />
              </Field>
            </div>

            <div>
              <Button type="submit" loading={savingProfile}>
                Enregistrer le profil
              </Button>
            </div>
          </form>
        </Card>

        <Card>
          <h2 className="mb-4 text-base font-semibold text-titre">Changer le mot de passe</h2>

          <form
            id="password-form"
            onSubmit={handlePassword}
            className="flex flex-col gap-4"
            noValidate
          >
            <FormError message={passwordErrors.general ?? null} />

            <Field
              label="Mot de passe actuel"
              htmlFor="password-current"
              error={passwordErrors.current ?? null}
              required
              hint="Le mot de passe qui vous a été communiqué, ou celui que vous utilisez actuellement."
            >
              <PasswordInput
                id="password-current"
                autoComplete="current-password"
                required
                value={currentPassword}
                invalid={Boolean(passwordErrors.current)}
                describedBy={passwordErrors.current ? 'password-current-error' : undefined}
                onChange={(event) => setCurrentPassword(event.target.value)}
              />
            </Field>

            <Field
              label="Nouveau mot de passe"
              htmlFor="password-new"
              error={passwordErrors.password ?? null}
              required
              hint="10 caractères minimum."
            >
              <PasswordInput
                id="password-new"
                autoComplete="new-password"
                required
                value={password}
                invalid={Boolean(passwordErrors.password)}
                describedBy={passwordErrors.password ? 'password-new-error' : undefined}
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
              <Button type="submit" loading={submittingPassword}>
                Enregistrer le mot de passe
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </section>
  )
}
