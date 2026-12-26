import { Fragment, useCallback, useEffect, useMemo, useState } from 'react'

import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { FormError } from '../../components/ui/FormError'
import { PageHeader } from '../../components/ui/PageHeader'
import { Skeleton } from '../../components/ui/Skeleton'
import { useToast } from '../../components/ui/toastContext'
import { ApiError } from '../../services/api/client'
import {
  ADMIN_REQUIRED_PERMISSIONS,
  ADMIN_ROLE_CODE,
  BAR_MANAGER_CODE,
  IMPUTE_PERMISSION,
  listPermissions,
  listRoles,
  updateRolePermissions,
} from '../../services/api/roles'
import type { PermissionItem, RoleItem } from '../../services/api/roles'

/** Cellules verrouillées : garde-fous serveur (DEC-012 et DEC-009). */
function isLocked(roleCode: string, permissionCode: string): boolean {
  if (roleCode === ADMIN_ROLE_CODE && ADMIN_REQUIRED_PERMISSIONS.includes(permissionCode)) {
    return true
  }

  return roleCode === BAR_MANAGER_CODE && permissionCode === IMPUTE_PERMISSION
}

function toSets(roles: RoleItem[]): Record<string, Set<string>> {
  return Object.fromEntries(roles.map((role) => [role.code, new Set(role.permissions)]))
}

/** Écran « Rôles & permissions » (administrateur uniquement, DEC-012, DEC-014). */
export function RolesPage() {
  const { notify } = useToast()

  const [roles, setRoles] = useState<RoleItem[]>([])
  const [permissions, setPermissions] = useState<PermissionItem[]>([])
  const [selection, setSelection] = useState<Record<string, Set<string>>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const reload = useCallback(() => {
    setLoading(true)
    setRefreshKey((value) => value + 1)
  }, [])

  useEffect(() => {
    let active = true

    Promise.all([listRoles(), listPermissions()])
      .then(([rolesData, permissionsData]) => {
        if (!active) {
          return
        }
        setRoles(rolesData)
        setPermissions(permissionsData)
        setSelection(toSets(rolesData))
        setError(null)
      })
      .catch((err: unknown) => {
        if (!active) {
          return
        }
        setError(
          err instanceof ApiError ? err.message : 'Impossible de charger les rôles et permissions.',
        )
      })
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [refreshKey])

  const modules = useMemo(() => {
    const grouped = new Map<string, PermissionItem[]>()

    for (const permission of permissions) {
      const list = grouped.get(permission.module) ?? []
      list.push(permission)
      grouped.set(permission.module, list)
    }

    return [...grouped.entries()]
  }, [permissions])

  const dirtyRoles = useMemo(
    () =>
      roles.filter((role) => {
        const current = selection[role.code] ?? new Set<string>()
        if (current.size !== role.permissions.length) {
          return true
        }
        return role.permissions.some((code) => !current.has(code))
      }),
    [roles, selection],
  )

  const toggle = (roleCode: string, permissionCode: string, checked: boolean) => {
    setSelection((previous) => {
      const next = { ...previous, [roleCode]: new Set(previous[roleCode] ?? []) }

      if (checked) {
        next[roleCode]?.add(permissionCode)
      } else {
        next[roleCode]?.delete(permissionCode)
      }

      return next
    })
  }

  const handleSave = async () => {
    setSaving(true)
    setSaveError(null)

    try {
      for (const role of dirtyRoles) {
        const codes = [...(selection[role.code] ?? new Set<string>())].sort()
        await updateRolePermissions(role.id, codes)
      }
      setConfirmOpen(false)
      notify(
        dirtyRoles.length > 1
          ? 'Permissions enregistrées.'
          : `Permissions du rôle « ${dirtyRoles[0]?.label ?? ''} » enregistrées.`,
      )
      reload()
    } catch (err) {
      setSaveError(err instanceof ApiError ? err.message : 'Une erreur inattendue est survenue.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section aria-labelledby="roles-title">
      <PageHeader
        title="Rôles & permissions"
        subtitle="Cochez les permissions accordées à chaque rôle. Les changements s'appliquent immédiatement après enregistrement."
        actions={
          <Button
            icon="check"
            loading={saving}
            disabled={loading || dirtyRoles.length === 0}
            onClick={() => {
              setSaveError(null)
              setConfirmOpen(true)
            }}
          >
            Enregistrer les modifications
          </Button>
        }
      />

      <Card className="mb-6">
        <p className="text-sm text-texte-attenue">
          Les 6 rôles sont fixes (DEC-012) : seul l'administrateur coche ou décoche leurs
          permissions. Les cases verrouillées protègent l'application : le rôle Administrateur
          conserve la gestion des comptes et des rôles, et le rôle Responsable bar ne peut jamais
          recevoir l&apos;imputation sur chambre (DEC-009).
        </p>
      </Card>

      {error !== null && (
        <div className="mb-6 space-y-3">
          <FormError message={error} />
          <Button variant="secondary" size="sm" onClick={reload}>
            Réessayer
          </Button>
        </div>
      )}

      <Card className="p-0 md:p-0">
        {loading ? (
          <div className="space-y-2 p-4">
            {[0, 1, 2, 3, 4].map((index) => (
              <Skeleton key={index} className="h-10 w-full" />
            ))}
          </div>
        ) : (
          <div className="max-h-[70vh] overflow-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="sticky top-0 z-10 bg-gray-50 text-xs tracking-wide text-gray-500 uppercase">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Permission
                  </th>
                  {roles.map((role) => (
                    <th key={role.code} scope="col" className="px-4 py-3 text-center font-semibold">
                      {role.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {modules.map(([module, modulePermissions]) => (
                  <Fragment key={module}>
                    <tr className="border-t border-bordure">
                      <th
                        colSpan={roles.length + 1}
                        scope="colgroup"
                        className="bg-gray-50/70 px-4 py-2 text-left text-xs font-semibold tracking-wide text-gray-500 uppercase"
                      >
                        {module}
                      </th>
                    </tr>
                    {modulePermissions.map((permission) => (
                      <tr
                        key={permission.code}
                        className="border-t border-bordure-subtile hover:bg-gray-50"
                      >
                        <td className="px-4 py-3">
                          <span className="block text-texte">{permission.label}</span>
                          <code className="block text-xs text-texte-attenue">
                            {permission.code}
                          </code>
                        </td>
                        {roles.map((role) => {
                          const locked = isLocked(role.code, permission.code)
                          return (
                            <td key={role.code} className="px-4 py-3 text-center">
                              <input
                                type="checkbox"
                                className="h-5 w-5 rounded border-bordure accent-primaire disabled:cursor-not-allowed disabled:opacity-50"
                                aria-label={`${role.label} : ${permission.label}`}
                                title={locked ? 'Permission verrouillée (garde-fou).' : undefined}
                                checked={selection[role.code]?.has(permission.code) ?? false}
                                disabled={locked}
                                onChange={(event) =>
                                  toggle(role.code, permission.code, event.target.checked)
                                }
                              />
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <ConfirmDialog
        open={confirmOpen}
        title="Enregistrer les permissions"
        message={`Modifier les permissions de : ${dirtyRoles.map((role) => role.label).join(', ')} ? Les utilisateurs concernés verront leurs accès changer immédiatement.`}
        confirmLabel="Enregistrer"
        tone="primary"
        loading={saving}
        error={saveError}
        onConfirm={() => void handleSave()}
        onCancel={() => {
          setConfirmOpen(false)
          setSaveError(null)
        }}
      />
    </section>
  )
}
