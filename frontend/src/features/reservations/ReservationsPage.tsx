import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'

import { ActionMenu } from '../../components/ui/ActionMenu'
import type { ActionMenuItem } from '../../components/ui/ActionMenu'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { DataTable } from '../../components/ui/DataTable'
import type { DataTableColumn } from '../../components/ui/DataTable'
import { EmptyState } from '../../components/ui/EmptyState'
import { Field } from '../../components/ui/Field'
import { FormError } from '../../components/ui/FormError'
import { Input } from '../../components/ui/Input'
import { PageHeader } from '../../components/ui/PageHeader'
import { Pagination } from '../../components/ui/Pagination'
import { Select } from '../../components/ui/Select'
import { useToast } from '../../components/ui/toastContext'
import { ApiError } from '../../services/api/client'
import { listReservations, markReservationNoShow } from '../../services/api/reservations'
import type { ReservationItem } from '../../services/api/reservations'
import { formatFcfa } from '../../utils/currency'
import { formatShortDateTimeFr, formatShortDayTimeFr } from '../../utils/date'
import { CancelReservationModal } from './CancelReservationModal'
import { ReservationFormModal } from './ReservationFormModal'
import { RESERVATION_STATUS_META, RESERVATION_STATUS_ORDER } from './reservationStatus'

type Filters = { search: string; status: string; from: string; to: string }

const EMPTY_FILTERS: Filters = { search: '', status: '', from: '', to: '' }

/**
 * Écran « Réservations » (lot 3, DEC-021, DEC-022) — permission
 * `reservations.manage` : liste filtrable, création, modification, annulation
 * avec confirmation et non-présentation.
 */
export function ReservationsPage() {
  const { notify } = useToast()

  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS)
  const [applied, setApplied] = useState<Filters>(EMPTY_FILTERS)
  const [page, setPage] = useState(1)
  const [reservations, setReservations] = useState<ReservationItem[]>([])
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<ReservationItem | null>(null)
  const [cancelTarget, setCancelTarget] = useState<ReservationItem | null>(null)
  const [noShowTarget, setNoShowTarget] = useState<ReservationItem | null>(null)
  const [noShowBusy, setNoShowBusy] = useState(false)
  const [noShowError, setNoShowError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const reload = useCallback(() => {
    setLoading(true)
    setRefreshKey((value) => value + 1)
  }, [])

  useEffect(() => {
    let active = true

    listReservations({
      page,
      search: applied.search === '' ? undefined : applied.search,
      status: applied.status === '' ? undefined : applied.status,
      from: applied.from === '' ? undefined : applied.from,
      to: applied.to === '' ? undefined : applied.to,
    })
      .then((result) => {
        if (!active) {
          return
        }
        setReservations(result.data)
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
        setError(err instanceof ApiError ? err.message : 'Impossible de charger les réservations.')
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

  const handleFilter = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setLoading(true)
    setPage(1)
    setApplied({ ...filters, search: filters.search.trim() })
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

  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const handleSaved = (message: string, warnings: string[]) => {
    setFormOpen(false)
    setEditing(null)
    notify(message)
    for (const warning of warnings) {
      notify(warning, 'error')
    }
    reload()
  }

  const closeNoShow = () => {
    setNoShowTarget(null)
    setNoShowError(null)
  }

  const handleNoShow = async () => {
    if (noShowTarget === null) {
      return
    }

    setNoShowBusy(true)
    setNoShowError(null)

    try {
      await markReservationNoShow(noShowTarget.id)
      notify(`Réservation « ${noShowTarget.reference} » marquée non présentée.`)
      closeNoShow()
      reload()
    } catch (err) {
      setNoShowError(
        err instanceof ApiError
          ? (err.fieldError('status') ?? err.message)
          : 'Une erreur inattendue est survenue. Veuillez réessayer.',
      )
    } finally {
      setNoShowBusy(false)
    }
  }

  const columns: DataTableColumn<ReservationItem>[] = [
    {
      key: 'reference',
      header: 'Référence',
      render: (reservation) => (
        <span className="font-medium whitespace-nowrap text-titre">{reservation.reference}</span>
      ),
    },
    {
      key: 'client',
      header: 'Client',
      render: (reservation) => (
        <span className="flex min-w-0 flex-col">
          <span className="font-medium break-words text-titre">{reservation.client.full_name}</span>
          <span className="hidden text-xs text-texte-attenue xl:block">
            {reservation.client.phone}
          </span>
        </span>
      ),
    },
    {
      key: 'room',
      header: 'Chambre',
      className: 'hidden xl:table-cell',
      render: (reservation) => (
        <span className="flex flex-col">
          <span className="font-medium text-texte">{reservation.room.name}</span>
          <span className="text-xs text-texte-attenue">{reservation.room.category.name}</span>
        </span>
      ),
    },
    {
      key: 'period',
      header: 'Période',
      render: (reservation) => (
        <span
          className="flex flex-col text-xs text-texte"
          title={`Arrivée : ${formatShortDateTimeFr(reservation.expected_arrival_at)} — Départ : ${formatShortDateTimeFr(reservation.expected_departure_at)}`}
        >
          <span className="whitespace-nowrap">
            <span className="sr-only">Arrivée : </span>
            {formatShortDayTimeFr(reservation.expected_arrival_at)}
          </span>
          <span className="whitespace-nowrap text-texte-attenue">
            <span className="sr-only">Départ : </span>
            {formatShortDayTimeFr(reservation.expected_departure_at)}
          </span>
        </span>
      ),
    },
    {
      key: 'estimate',
      header: 'Montant estimé',
      className: 'hidden xl:table-cell',
      render: (reservation) => (
        <span className="whitespace-nowrap text-texte">
          {reservation.estimated_amount !== null
            ? formatFcfa(reservation.estimated_amount)
            : 'À calculer'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Statut',
      render: (reservation) => (
        <Badge tone={RESERVATION_STATUS_META[reservation.status].tone} dot>
          {reservation.status_label}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      stickyRight: true,
      render: (reservation) => {
        if (reservation.status !== 'confirmee') {
          return <span className="text-texte-attenue">—</span>
        }

        const items: ActionMenuItem[] = [
          {
            key: 'edit',
            label: 'Modifier',
            icon: 'edit',
            onSelect: () => {
              setEditing(reservation)
              setFormOpen(true)
            },
          },
          {
            key: 'cancel',
            label: 'Annuler la réservation',
            icon: 'ban',
            tone: 'danger',
            onSelect: () => setCancelTarget(reservation),
          },
          {
            key: 'noshow',
            label: 'Marquer non présentée',
            icon: 'user-x',
            onSelect: () => {
              setNoShowError(null)
              setNoShowTarget(reservation)
            },
          },
        ]

        return (
          <ActionMenu label={`Actions de la réservation ${reservation.reference}`} items={items} />
        )
      },
    },
  ]

  return (
    <section aria-labelledby="reservations-title">
      <PageHeader
        title="Réservations"
        subtitle="Créer, modifier, annuler et suivre les réservations des chambres."
        actions={
          <Button icon="plus" onClick={openCreate}>
            Nouvelle réservation
          </Button>
        }
      />

      <Card className="mb-4">
        <form
          onSubmit={handleFilter}
          className="grid gap-4 md:grid-cols-2 xl:grid-cols-4"
          noValidate
        >
          <Field label="Recherche" htmlFor="reservations-search">
            <Input
              id="reservations-search"
              placeholder="Référence, client ou téléphone"
              value={filters.search}
              onChange={(event) => setFilters({ ...filters, search: event.target.value })}
            />
          </Field>
          <Field label="Statut" htmlFor="reservations-status">
            <Select
              id="reservations-status"
              value={filters.status}
              onChange={(event) => setFilters({ ...filters, status: event.target.value })}
            >
              <option value="">Tous les statuts</option>
              {RESERVATION_STATUS_ORDER.map((status) => (
                <option key={status} value={status}>
                  {RESERVATION_STATUS_META[status].label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Du" htmlFor="reservations-from">
            <Input
              id="reservations-from"
              type="date"
              value={filters.from}
              onChange={(event) => setFilters({ ...filters, from: event.target.value })}
            />
          </Field>
          <Field label="Au" htmlFor="reservations-to">
            <Input
              id="reservations-to"
              type="date"
              value={filters.to}
              onChange={(event) => setFilters({ ...filters, to: event.target.value })}
            />
          </Field>
          <div className="flex flex-wrap items-center gap-2 md:col-span-2 xl:col-span-4">
            <Button type="submit" icon="search">
              Filtrer
            </Button>
            <Button type="button" variant="secondary" onClick={handleReset}>
              Réinitialiser
            </Button>
          </div>
        </form>
      </Card>

      {error !== null && (
        <div className="mb-4 space-y-3">
          <FormError message={error} />
          <Button variant="secondary" size="sm" onClick={reload}>
            Réessayer
          </Button>
        </div>
      )}

      <Card className="p-0 md:p-0">
        <DataTable
          columns={columns}
          rows={reservations}
          rowKey={(reservation) => reservation.id}
          loading={loading}
          empty={
            <EmptyState
              icon="calendar"
              title="Aucune réservation"
              description="Aucune réservation ne correspond à ces filtres."
              action={
                <Button icon="plus" onClick={openCreate}>
                  Nouvelle réservation
                </Button>
              }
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

      {formOpen && (
        <ReservationFormModal
          key={editing?.id ?? 'new'}
          reservation={editing}
          onClose={() => {
            setFormOpen(false)
            setEditing(null)
          }}
          onSaved={handleSaved}
        />
      )}

      {cancelTarget !== null && (
        <CancelReservationModal
          key={cancelTarget.id}
          reservation={cancelTarget}
          onClose={() => setCancelTarget(null)}
          onCancelled={(message) => {
            setCancelTarget(null)
            notify(message)
            reload()
          }}
        />
      )}

      <ConfirmDialog
        open={noShowTarget !== null}
        title="Marquer comme non présentée ?"
        message={
          noShowTarget !== null
            ? `La réservation « ${noShowTarget.reference} » de ${noShowTarget.client.full_name} (${noShowTarget.room.name}) sera marquée « Non présentée ». La chambre sera de nouveau disponible.`
            : ''
        }
        confirmLabel="Marquer non présentée"
        tone="danger"
        loading={noShowBusy}
        error={noShowError}
        onConfirm={() => {
          void handleNoShow()
        }}
        onCancel={closeNoShow}
      />
    </section>
  )
}
