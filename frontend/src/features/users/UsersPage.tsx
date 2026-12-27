import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'

import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { DataTable } from '../../components/ui/DataTable'
import type { DataTableColumn } from '../../components/ui/DataTable'
import { EmptyState } from '../../components/ui/EmptyState'
import { Input } from '../../components/ui/Input'
import { PageHeader } from '../../components/ui/PageHeader'
import { Pagination } from '../../components/ui/Pagination'
import { useToast } from '../../components/ui/toastContext'
import { ApiError } from '../../services/api/client'
import { listRoles } from '../../services/api/roles'
import type { RoleItem } from '../../services/api/roles'
import { activateUser, deactivateUser, listUsers } from '../../services/api/users'
import type { Paginated, UserItem } from '../../services/api/users'
import { ResetPasswordModal } from './ResetPasswordModal'
import { UserFormModal } from './UserFormModal'

type ConfirmState = { user: UserItem; action: 'deactivate' | 'activate' } | null

/** Écran « Utilisateurs » (administrateur uniquement, DEC-012, DEC-014). */
export function UsersPage() {
  const { notify } = useToast()

  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [data, setData] = useState<Paginated<UserItem> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [roles, setRoles] = useState<RoleItem[]>([])

  const [formOpen, setFormOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<UserItem | null>(null)
  const [resetUser, setResetUser] = useState<UserItem | null>(null)
  const [confirm, setConfirm] = useState<ConfirmState>(null)
  const [confirmBusy, setConfirmBusy] = useState(false)
  const [confirmError, setConfirmError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const reload = useCallback(() => {
    setLoading(true)
    setRefreshKey((value) => value + 1)
  }, [])

  useEffect(() => {
    let active = true

    listUsers({ page, search })
      .then((result) => {
        if (!active) {
          return
        }
        setData(result)
        setError(null)
      })
      .catch((err: unknown) => {
        if (!active) {
          return
        }
        setError(err instanceof ApiError ? err.message : 'Impossible de charger les comptes.')
      })
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [page, search, refreshKey])

  useEffect(() => {
    listRoles()
      .then(setRoles)
      .catch(() => setRoles([]))
  }, [])

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setLoading(true)
    setPage(1)
    setSearch(searchInput.trim())
  }

  const handlePageChange = (nextPage: number) => {
    setLoading(true)
    setPage(nextPage)
  }

  const closeConfirm = () => {
    setConfirm(null)
    setConfirmError(null)
  }

  const handleConfirm = async () => {
    if (confirm === null) {
      return
    }

    setConfirmBusy(true)
    setConfirmError(null)

    try {
      if (confirm.action === 'deactivate') {
        await deactivateUser(confirm.user.id)
        notify(`Compte « ${confirm.user.username} » désactivé.`)
      } else {
        await activateUser(confirm.user.id)
        notify(`Compte « ${confirm.user.username} » réactivé.`)
      }
      closeConfirm()
      reload()
    } catch (err) {
      setConfirmError(err instanceof ApiError ? err.message : 'Une erreur inattendue est survenue.')
    } finally {
      setConfirmBusy(false)
    }
  }

  const columns: DataTableColumn<UserItem>[] = [
    {
      key: 'name',
      header: 'Nom',
      render: (user) => <span className="font-medium text-titre">{user.name}</span>,
    },
    {
      key: 'username',
      header: 'Identifiant',
      render: (user) => <span className="text-texte-attenue">{user.username}</span>,
    },
    { key: 'email', header: 'E-mail', render: (user) => user.email ?? '—' },
    {
      key: 'roles',
      header: 'Rôles',
      render: (user) => (
        <span className="flex flex-wrap gap-1">
          {user.roles.map((role) => (
            <Badge key={role.code} tone="gray">
              {role.label}
            </Badge>
          ))}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'État',
      render: (user) => (
        <Badge tone={user.is_active ? 'success' : 'gray'} dot>
          {user.is_active ? 'Actif' : 'Inactif'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      render: (user) => (
        <div className="flex justify-end gap-1">
          <Button
            variant="ghost"
            size="sm"
            icon="edit"
            aria-label={`Modifier le compte ${user.username}`}
            onClick={() => {
              setEditingUser(user)
              setFormOpen(true)
            }}
          >
            Modifier
          </Button>
          <Button
            variant="ghost"
            size="sm"
            icon="key"
            aria-label={`Réinitialiser le mot de passe de ${user.username}`}
            onClick={() => setResetUser(user)}
          >
            Réinitialiser
          </Button>
          {user.is_active ? (
            <Button
              variant="ghost"
              size="sm"
              aria-label={`Désactiver le compte ${user.username}`}
              className="text-error-600 dark:text-error-700"
              onClick={() => {
                setConfirmError(null)
                setConfirm({ user, action: 'deactivate' })
              }}
            >
              Désactiver
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              aria-label={`Réactiver le compte ${user.username}`}
              onClick={() => {
                setConfirmError(null)
                setConfirm({ user, action: 'activate' })
              }}
            >
              Réactiver
            </Button>
          )}
        </div>
      ),
    },
  ]

  return (
    <section aria-labelledby="users-title">
      <PageHeader
        title="Utilisateurs"
        subtitle="Comptes d'accès au logiciel : création, rôles, activation et réinitialisation."
        actions={
          <Button
            icon="plus"
            onClick={() => {
              setEditingUser(null)
              setFormOpen(true)
            }}
          >
            Nouveau compte
          </Button>
        }
      />

      <Card className="p-0 md:p-0">
        <form
          onSubmit={handleSearch}
          className="flex flex-wrap items-end gap-2 border-b border-bordure p-4"
        >
          <div className="min-w-56 flex-1">
            <Input
              aria-label="Rechercher un compte"
              placeholder="Rechercher (nom, identifiant, e-mail)"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
            />
          </div>
          <Button type="submit" variant="secondary" icon="search">
            Rechercher
          </Button>
        </form>

        {error !== null && (
          <div
            role="alert"
            className="flex flex-wrap items-center gap-3 border-b border-bordure bg-error-50 p-4 text-sm text-error-700"
          >
            <span>{error}</span>
            <Button variant="secondary" size="sm" onClick={reload}>
              Réessayer
            </Button>
          </div>
        )}

        <DataTable
          columns={columns}
          rows={data?.data ?? []}
          rowKey={(user) => user.id}
          loading={loading}
          empty={
            <EmptyState
              icon="users"
              title="Aucun compte"
              description={
                search === ''
                  ? 'Créez le premier compte avec le bouton « Nouveau compte ».'
                  : 'Aucun compte ne correspond à cette recherche.'
              }
            />
          }
        />

        {data !== null && (
          <Pagination
            page={data.meta.current_page}
            lastPage={data.meta.last_page}
            total={data.meta.total}
            onPageChange={handlePageChange}
          />
        )}
      </Card>

      {formOpen && (
        <UserFormModal
          key={editingUser?.id ?? 'nouveau'}
          user={editingUser}
          roles={roles}
          onClose={() => setFormOpen(false)}
          onSaved={(message) => {
            setFormOpen(false)
            notify(message)
            reload()
          }}
        />
      )}

      {resetUser !== null && (
        <ResetPasswordModal
          key={resetUser.id}
          user={resetUser}
          onClose={() => setResetUser(null)}
          onSaved={(message) => {
            setResetUser(null)
            notify(message)
            reload()
          }}
        />
      )}

      <ConfirmDialog
        open={confirm !== null}
        title={confirm?.action === 'deactivate' ? 'Désactiver le compte' : 'Réactiver le compte'}
        message={
          confirm === null
            ? ''
            : confirm.action === 'deactivate'
              ? `Le compte « ${confirm.user.username} » ne pourra plus se connecter et ses sessions en cours seront fermées.`
              : `Le compte « ${confirm.user.username} » pourra de nouveau se connecter.`
        }
        confirmLabel={
          confirm?.action === 'deactivate' ? 'Désactiver le compte' : 'Réactiver le compte'
        }
        tone={confirm?.action === 'deactivate' ? 'danger' : 'primary'}
        loading={confirmBusy}
        error={confirmError}
        onConfirm={() => void handleConfirm()}
        onCancel={closeConfirm}
      />
    </section>
  )
}
