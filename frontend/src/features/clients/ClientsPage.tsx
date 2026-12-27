import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'

import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { FormError } from '../../components/ui/FormError'
import { Input } from '../../components/ui/Input'
import { PageHeader } from '../../components/ui/PageHeader'
import { Pagination } from '../../components/ui/Pagination'
import { Skeleton } from '../../components/ui/Skeleton'
import { useToast } from '../../components/ui/toastContext'
import { ApiError } from '../../services/api/client'
import { listClients } from '../../services/api/clients'
import type { ClientItem } from '../../services/api/clients'
import { ClientCard } from './ClientCard'
import { ClientDetailModal } from './ClientDetailModal'
import { ClientFormModal } from './ClientFormModal'

/**
 * Écran « Clients » (lot 3, DEC-021, DEC-022) — permission `clients.manage` :
 * cartes (initiales, nom, téléphone, nombre de réservations), recherche et
 * pagination ; fiche client avec historique.
 */
export function ClientsPage() {
  const { notify } = useToast()

  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [clients, setClients] = useState<ClientItem[]>([])
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [editingClient, setEditingClient] = useState<ClientItem | null>(null)
  const [detailId, setDetailId] = useState<number | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const reload = useCallback(() => {
    setLoading(true)
    setRefreshKey((value) => value + 1)
  }, [])

  useEffect(() => {
    let active = true

    listClients({ page, search })
      .then((result) => {
        if (!active) {
          return
        }
        setClients(result.data)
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
        setError(err instanceof ApiError ? err.message : 'Impossible de charger les clients.')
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

  const openCreate = () => {
    setEditingClient(null)
    setFormOpen(true)
  }

  return (
    <section aria-labelledby="clients-title">
      <PageHeader
        title="Clients"
        subtitle="Fiches clients : recherche, création et historique des réservations."
        actions={
          <Button icon="plus" onClick={openCreate}>
            Nouveau client
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-bordure bg-surface p-3">
        <form onSubmit={handleSearch} className="flex min-w-56 flex-1 flex-wrap items-center gap-2">
          <div className="min-w-48 flex-1">
            <Input
              aria-label="Rechercher un client"
              placeholder="Rechercher (nom, téléphone)"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
            />
          </div>
          <Button type="submit" variant="secondary" icon="search">
            Rechercher
          </Button>
        </form>
      </div>

      {error !== null && (
        <div className="mb-4 space-y-3">
          <FormError message={error} />
          <Button variant="secondary" size="sm" onClick={reload}>
            Réessayer
          </Button>
        </div>
      )}

      {loading ? (
        <div role="status" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <span className="sr-only">Chargement des clients…</span>
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <Skeleton key={index} className="h-24 w-full rounded-2xl" />
          ))}
        </div>
      ) : clients.length === 0 ? (
        <Card>
          <EmptyState
            icon="users"
            title="Aucun client"
            description={
              search === ''
                ? 'Créez la première fiche client avec le bouton « Nouveau client ».'
                : 'Aucun client ne correspond à cette recherche.'
            }
            action={
              <Button icon="plus" onClick={openCreate}>
                Nouveau client
              </Button>
            }
          />
        </Card>
      ) : (
        <>
          <p className="mb-4 text-sm text-texte-attenue">
            {meta.total} client{meta.total > 1 ? 's' : ''}
          </p>
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {clients.map((client) => (
              <li key={client.id}>
                <ClientCard client={client} onOpen={(opened) => setDetailId(opened.id)} />
              </li>
            ))}
          </ul>
          <div className="mt-6">
            <Pagination
              page={meta.current_page}
              lastPage={meta.last_page}
              total={meta.total}
              onPageChange={handlePageChange}
            />
          </div>
        </>
      )}

      {formOpen && (
        <ClientFormModal
          key={editingClient?.id ?? 'new'}
          client={editingClient}
          onClose={() => setFormOpen(false)}
          onSaved={(message) => {
            setFormOpen(false)
            notify(message)
            reload()
          }}
        />
      )}

      {detailId !== null && (
        <ClientDetailModal
          key={detailId}
          clientId={detailId}
          onClose={() => setDetailId(null)}
          onEdit={(client) => {
            setDetailId(null)
            setEditingClient(client)
            setFormOpen(true)
          }}
        />
      )}
    </section>
  )
}
