import { useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'

import { AuthShell } from '../../components/layout/AuthShell'
import { Button } from '../../components/ui/Button'
import { Field } from '../../components/ui/Field'
import { FormError } from '../../components/ui/FormError'
import { Input } from '../../components/ui/Input'
import { PasswordInput } from '../../components/ui/PasswordInput'
import { ApiError } from '../../services/api/client'
import { useAuth } from './authContext'

type LocationState = { from?: string } | null

export function LoginPage() {
  const { user, loading, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const state = location.state as LocationState

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [usernameError, setUsernameError] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)

  if (!loading && user !== null && !user.must_change_password) {
    return <Navigate to="/app" replace />
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitting(true)
    setUsernameError(null)
    setFormError(null)

    try {
      await login(username, password)
      const destination =
        state?.from !== undefined && state.from !== '/connexion' ? state.from : '/app'
      navigate(destination, { replace: true })
    } catch (error) {
      if (error instanceof ApiError) {
        const erreurChamp = error.fieldError('username')
        if (erreurChamp !== null) {
          setUsernameError(erreurChamp)
        } else {
          setFormError(error.message)
        }
      } else {
        setFormError('Une erreur inattendue est survenue. Veuillez réessayer.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell title="Connexion">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <FormError message={formError} />

        <Field label="Nom d'utilisateur" htmlFor="login-username" error={usernameError} required>
          <Input
            id="login-username"
            name="username"
            autoComplete="username"
            autoFocus
            required
            value={username}
            invalid={usernameError !== null}
            describedBy={usernameError !== null ? 'login-username-error' : undefined}
            onChange={(event) => setUsername(event.target.value)}
          />
        </Field>

        <Field label="Mot de passe" htmlFor="login-password" required>
          <PasswordInput
            id="login-password"
            name="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </Field>

        <Button type="submit" loading={submitting} icon="log-in" className="mt-2 w-full">
          {submitting ? 'Connexion…' : 'Se connecter'}
        </Button>
      </form>
    </AuthShell>
  )
}
