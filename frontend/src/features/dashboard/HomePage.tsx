import { Link } from 'react-router'

import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { buttonClasses } from '../../components/ui/buttonStyles'
import { useApiHealth } from '../../hooks/useApiHealth'
import { useAuth } from '../auth/authContext'

/** Écran d'accueil (`/app`) : compte courant, liaison API et raccourcis autorisés. */
export function HomePage() {
  const { user, can, isAdmin } = useAuth()
  const { state, reload } = useApiHealth()

  const shortcuts = [
    ...(can('rooms.view')
      ? [
          {
            to: '/app/chambres',
            label: 'Chambres',
            description: "Consulter l'état des chambres et le modifier.",
          },
        ]
      : []),
    ...(can('reservations.manage')
      ? [
          {
            to: '/app/reservations',
            label: 'Réservations',
            description: 'Créer, modifier, annuler et suivre les réservations.',
          },
        ]
      : []),
    ...(can('clients.manage')
      ? [
          {
            to: '/app/clients',
            label: 'Clients',
            description: 'Rechercher, créer et modifier les fiches clients.',
          },
        ]
      : []),
    ...(can('users.manage')
      ? [
          {
            to: '/app/utilisateurs',
            label: 'Utilisateurs',
            description: 'Créer, modifier, activer ou désactiver les comptes.',
          },
        ]
      : []),
    ...(can('roles.manage')
      ? [
          {
            to: '/app/roles',
            label: 'Rôles & permissions',
            description: 'Cocher les permissions accordées à chaque rôle.',
          },
        ]
      : []),
    ...(can('audit.view')
      ? [
          {
            to: '/app/audit',
            label: "Journal d'audit",
            description: 'Consulter les opérations sensibles.',
          },
        ]
      : []),
    ...(isAdmin
      ? [
          {
            to: '/app/systeme',
            label: 'État du système',
            description: "Vérifier la liaison avec l'API.",
          },
        ]
      : []),
  ]

  return (
    <section aria-labelledby="home-title">
      <PageHeader
        title={`Bonjour ${user?.name ?? ''}`}
        subtitle="Bienvenue dans le logiciel de gestion de l'établissement."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <h2 className="mb-4 text-base font-semibold text-titre">Votre compte</h2>
          <dl className="grid gap-3 text-sm">
            <div className="flex flex-wrap justify-between gap-2">
              <dt className="text-texte-attenue">Identifiant</dt>
              <dd className="font-medium text-titre">{user?.username}</dd>
            </div>
            <div className="flex flex-wrap justify-between gap-2">
              <dt className="text-texte-attenue">E-mail</dt>
              <dd className="font-medium text-titre">{user?.email ?? 'Non renseigné'}</dd>
            </div>
            <div className="flex flex-wrap justify-between gap-2">
              <dt className="text-texte-attenue">Rôles</dt>
              <dd className="flex flex-wrap justify-end gap-1">
                {user?.roles.map((role) => (
                  <Badge key={role.code} tone="brand">
                    {role.label}
                  </Badge>
                ))}
              </dd>
            </div>
          </dl>
          <p className="mt-4">
            <Link to="/app/profil" className={buttonClasses('secondary', 'sm')}>
              Mon profil
            </Link>
          </p>
        </Card>

        <Card>
          <h2 className="mb-4 text-base font-semibold text-titre">Liaison avec l&apos;API</h2>

          {state.status === 'loading' && (
            <p role="status" className="text-sm text-texte-attenue">
              Vérification de la liaison avec l&apos;API…
            </p>
          )}

          {state.status === 'error' && (
            <div role="alert" className="space-y-3 text-sm text-error-700">
              <p>Liaison impossible avec l&apos;API. {state.message}</p>
              <Button variant="secondary" size="sm" onClick={reload}>
                Réessayer
              </Button>
            </div>
          )}

          {state.status === 'success' && (
            <div className="space-y-3 text-sm">
              <Badge tone="success" dot>
                API joignable
              </Badge>
              <p className="text-texte-attenue">Application : {'KLAMMAN HÔTEL '}</p>
            </div>
          )}
        </Card>

        <Card>
          <h2 className="mb-4 text-base font-semibold text-titre">Accès rapides</h2>

          {shortcuts.length === 0 ? (
            <p className="text-sm text-texte-attenue">
              Aucun écran d&apos;administration ne vous est ouvert.
            </p>
          ) : (
            <ul className="space-y-2">
              {shortcuts.map((shortcut) => (
                <li key={shortcut.to}>
                  <Link
                    to={shortcut.to}
                    className="block rounded-lg border border-bordure p-3 hover:bg-gray-50"
                  >
                    <span className="block text-sm font-semibold text-primaire dark:text-brand-300">
                      {shortcut.label}
                    </span>
                    <span className="block text-xs text-texte-attenue">{shortcut.description}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </section>
  )
}
