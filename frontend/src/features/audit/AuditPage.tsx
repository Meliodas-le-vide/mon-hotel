import { useCallback, useEffect, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'

import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { DataTable } from '../../components/ui/DataTable'
import type { DataTableColumn } from '../../components/ui/DataTable'
import { EmptyState } from '../../components/ui/EmptyState'
import { Field } from '../../components/ui/Field'
import { FormError } from '../../components/ui/FormError'
import { Input } from '../../components/ui/Input'
import { ModalBase } from '../../components/ui/ModalBase'
import { PageHeader } from '../../components/ui/PageHeader'
import { Pagination } from '../../components/ui/Pagination'
import { Select } from '../../components/ui/Select'
import { ApiError } from '../../services/api/client'
import { ACTION_LABELS, listAuditLogs } from '../../services/api/audit'
import type { AuditEntry } from '../../services/api/audit'
import { listUsers } from '../../services/api/users'
import type { UserItem } from '../../services/api/users'
import { formatDateTimeFr } from '../../utils/date'
import { useAuth } from '../auth/authContext'

type Filters = { action: string; from: string; to: string; user: string }

const EMPTY_FILTERS: Filters = { action: '', from: '', to: '', user: '' }

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs text-texte-attenue">{label}</dt>
      <dd className="break-words text-texte">{children}</dd>
    </div>
  )
}

function JsonBlock({ title, values }: { title: string; values: Record<string, unknown> }) {
  const empty = Object.keys(values).length === 0

  return (
    <div>
      <h3 className="mb-1 text-sm font-semibold text-titre">{title}</h3>
      {empty ? (
        <p className="text-sm text-texte-attenue">Aucune valeur enregistrée.</p>
      ) : (
        <pre className="overflow-x-auto rounded-lg bg-gray-50 p-3 text-xs text-texte">
          {JSON.stringify(values, null, 2)}
        </pre>
      )}
    </div>
  )
}

/** Écran « Journal d'audit » (administrateur et gérant, DEC-013, DEC-014). */
export function AuditPage() {
  const { can } = useAuth()
  const canFilterByUser = can('users.manage')

  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS)
  const [applied, setApplied] = useState<Filters>(EMPTY_FILTERS)
  const [page, setPage] = useState(1)
  const [entries, setEntries] = useState<AuditEntry[]>([])
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selected, setSelected] = useState<AuditEntry | null>(null)
  const [users, setUsers] = useState<UserItem[]>([])

  const [refreshKey, setRefreshKey] = useState(0)

  const reload = useCallback(() => {
    setLoading(true)
    setRefreshKey((value) => value + 1)
  }, [])

  useEffect(() => {
    let active = true

    listAuditLogs({
      page,
      action: applied.action === '' ? undefined : applied.action,
      from: applied.from === '' ? undefined : applied.from,
      to: applied.to === '' ? undefined : applied.to,
      user: applied.user === '' ? undefined : applied.user,
    })
      .then((result) => {
        if (!active) {
          return
        }
        setEntries(result.data)
        setMeta({
          current_page: result.meta.current_page,
          last_page: result.meta.last_page,
          total: result.meta.total,
        })
        setError(null)
      })
      .catch((err: unknown) => {
        if (!active) {
          return
        }
        setError(
          err instanceof ApiError ? err.message : "Impossible de charger le journal d'audit.",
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
  }, [page, applied, refreshKey])

  useEffect(() => {
    if (!canFilterByUser) {
      return
    }
    listUsers()
      .then((result) => setUsers(result.data))
      .catch(() => setUsers([]))
  }, [canFilterByUser])

  const handleFilter = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setLoading(true)
    setPage(1)
    setApplied(filters)
  }

  const handleReset = () => {
    setLoading(true)
    setFilters(EMPTY_FILTERS)
    setApplied(EMPTY_FILTERS)
    setPage(1)
  }

  const handlePageChange = (nextPage: number) => {
    setLoading(true)
    setPage(nextPage)
  }

  const columns: DataTableColumn<AuditEntry>[] = [
    {
      key: 'date',
      header: 'Date',
      render: (entry) => (
        <span className="whitespace-nowrap">
          {entry.created_at !== null ? formatDateTimeFr(entry.created_at) : '—'}
        </span>
      ),
    },
    {
      key: 'user',
      header: 'Utilisateur',
      render: (entry) => (
        <span className="flex flex-col">
          <span className="font-medium text-titre">
            {entry.user?.name ?? entry.actor_username ?? '—'}
          </span>
          {entry.user !== null && (
            <span className="text-xs text-texte-attenue">{entry.user.username}</span>
          )}
        </span>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      render: (entry) => (
        <span className="flex flex-col">
          <span className="font-medium text-texte">
            {ACTION_LABELS[entry.action] ?? entry.action}
          </span>
          <code className="text-xs text-texte-attenue">{entry.action}</code>
        </span>
      ),
    },
    {
      key: 'entity',
      header: 'Entité',
      render: (entry) =>
        entry.entity === null
          ? '—'
          : `${entry.entity}${entry.entity_id !== null ? ` #${entry.entity_id}` : ''}`,
    },
    {
      key: 'detail',
      header: 'Détail',
      className: 'text-right',
      render: (entry) => (
        <Button
          variant="secondary"
          size="sm"
          aria-label={`Voir le détail de l'événement ${entry.id}`}
          onClick={() => setSelected(entry)}
        >
          Voir
        </Button>
      ),
    },
  ]

  return (
    <section aria-labelledby="audit-title">
      <PageHeader
        title="Journal d'audit"
        subtitle="Historique en lecture seule des opérations sensibles (DEC-013)."
      />

      <Card className="mb-6">
        <form onSubmit={handleFilter} className="grid gap-4 md:grid-cols-4">
          <Field label="Action" htmlFor="audit-action">
            <Select
              id="audit-action"
              value={filters.action}
              onChange={(event) => setFilters({ ...filters, action: event.target.value })}
            >
              <option value="">Toutes les actions</option>
              {Object.entries(ACTION_LABELS).map(([code, label]) => (
                <option key={code} value={code}>
                  {label}
                </option>
              ))}
            </Select>
          </Field>

          {canFilterByUser && (
            <Field label="Utilisateur" htmlFor="audit-user">
              <Select
                id="audit-user"
                value={filters.user}
                onChange={(event) => setFilters({ ...filters, user: event.target.value })}
              >
                <option value="">Tous les utilisateurs</option>
                {users.map((user) => (
                  <option key={user.id} value={String(user.id)}>
                    {user.name} ({user.username})
                  </option>
                ))}
              </Select>
            </Field>
          )}

          <Field label="Du" htmlFor="audit-from">
            <Input
              id="audit-from"
              type="date"
              value={filters.from}
              onChange={(event) => setFilters({ ...filters, from: event.target.value })}
            />
          </Field>

          <Field label="Au" htmlFor="audit-to">
            <Input
              id="audit-to"
              type="date"
              value={filters.to}
              onChange={(event) => setFilters({ ...filters, to: event.target.value })}
            />
          </Field>

          <div className="flex flex-wrap items-end gap-2 md:col-span-4">
            <Button type="submit" icon="search">
              Filtrer
            </Button>
            <Button type="button" variant="secondary" onClick={handleReset}>
              Réinitialiser
            </Button>
            {!canFilterByUser && (
              <p className="text-xs text-texte-attenue">
                Le filtre par utilisateur est réservé aux administrateurs.
              </p>
            )}
          </div>
        </form>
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
        <DataTable
          columns={columns}
          rows={entries}
          rowKey={(entry) => entry.id}
          loading={loading}
          empty={
            <EmptyState
              icon="file-text"
              title="Aucun événement"
              description="Aucune opération ne correspond à ces filtres."
            />
          }
        />

        {!loading && meta.total > 0 && (
          <Pagination
            page={meta.current_page}
            lastPage={meta.last_page}
            total={meta.total}
            onPageChange={handlePageChange}
          />
        )}
      </Card>

      <ModalBase
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={selected !== null ? `Événement #${selected.id}` : 'Événement'}
        subtitle={
          selected !== null ? (ACTION_LABELS[selected.action] ?? selected.action) : undefined
        }
        size="lg"
      >
        {selected !== null && (
          <div className="space-y-5">
            <dl className="grid gap-4 sm:grid-cols-2">
              <DetailRow label="Date et heure">
                {selected.created_at !== null ? formatDateTimeFr(selected.created_at) : '—'}
              </DetailRow>
              <DetailRow label="Utilisateur">
                {selected.user !== null
                  ? `${selected.user.name} (${selected.user.username})`
                  : 'Non connecté'}
              </DetailRow>
              <DetailRow label="Identifiant tenté / connu">
                {selected.actor_username ?? '—'}
              </DetailRow>
              <DetailRow label="Action">
                {ACTION_LABELS[selected.action] ?? selected.action} — <code>{selected.action}</code>
              </DetailRow>
              <DetailRow label="Entité">{selected.entity ?? '—'}</DetailRow>
              <DetailRow label="Identifiant de l'entité">{selected.entity_id ?? '—'}</DetailRow>
              <DetailRow label="Adresse IP">{selected.ip_address ?? '—'}</DetailRow>
              <DetailRow label="Identifiant de requête">{selected.request_id ?? '—'}</DetailRow>
              <div className="sm:col-span-2">
                <DetailRow label="Agent utilisateur">{selected.user_agent ?? '—'}</DetailRow>
              </div>
            </dl>

            <JsonBlock title="Anciennes valeurs" values={selected.old_values} />
            <JsonBlock title="Nouvelles valeurs" values={selected.new_values} />
          </div>
        )}
      </ModalBase>
    </section>
  )
}
