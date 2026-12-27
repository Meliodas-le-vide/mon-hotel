import type { ReactNode } from 'react'
import { Link, Navigate, useLocation } from 'react-router'

import { buttonClasses } from '../../components/ui/buttonStyles'
import { Skeleton } from '../../components/ui/Skeleton'
import { useAuth } from './authContext'

/** Écran imposé tant que le mot de passe temporaire n'a pas été changé (DEC-012, DEC-022). */
export const FORCED_PASSWORD_PATH = '/app/profil'

function FullPageLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <Skeleton className="h-8 w-48" />
    </div>
  )
}

/** Protège l'espace interne : connexion requise, mot de passe temporaire imposé. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <FullPageLoader />
  }

  if (user === null) {
    return <Navigate to="/connexion" replace state={{ from: location.pathname }} />
  }

  if (user.must_change_password && location.pathname !== FORCED_PASSWORD_PATH) {
    return <Navigate to={FORCED_PASSWORD_PATH} replace />
  }

  return <>{children}</>
}

function AccessDenied() {
  return (
    <section
      aria-labelledby="access-denied-title"
      className="rounded-2xl border border-bordure bg-surface p-6 text-center shadow-theme-sm"
    >
      <h1 id="access-denied-title" className="text-xl font-bold text-titre">
        Accès refusé
      </h1>
      <p className="mt-2 text-sm text-texte-attenue">
        Vous n&apos;avez pas les droits nécessaires pour consulter cet écran.
      </p>
      <p className="mt-4">
        <Link className={buttonClasses('secondary')} to="/app">
          Revenir à l&apos;accueil
        </Link>
      </p>
    </section>
  )
}

/** Masque un écran dont la permission manque (le backend reste la barrière). */
export function RequirePermission({
  permission,
  children,
}: {
  permission: string
  children: ReactNode
}) {
  const { can, loading } = useAuth()

  if (loading) {
    return <FullPageLoader />
  }

  return can(permission) ? <>{children}</> : <AccessDenied />
}

/** Écran réservé au rôle administrateur (DEC-014 : `/app/systeme`). */
export function RequireAdmin({ children }: { children: ReactNode }) {
  const { isAdmin, loading } = useAuth()

  if (loading) {
    return <FullPageLoader />
  }

  return isAdmin ? <>{children}</> : <AccessDenied />
}
