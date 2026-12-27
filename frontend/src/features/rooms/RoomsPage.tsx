import { useCallback, useEffect, useMemo, useState } from 'react'

import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { FormError } from '../../components/ui/FormError'
import { IconBase } from '../../components/ui/IconBase'
import { PageHeader } from '../../components/ui/PageHeader'
import { Skeleton } from '../../components/ui/Skeleton'
import { ApiError } from '../../services/api/client'
import { listRoomCategories, listRooms } from '../../services/api/rooms'
import type { RoomCategoryItem, RoomItem, RoomStatus } from '../../services/api/rooms'
import { formatFcfa } from '../../utils/currency'
import { useAuth } from '../auth/authContext'
import { RoomDetailModal } from './RoomDetailModal'
import { RoomRatesModal } from './RoomRatesModal'
import { RoomStatusTile } from './RoomStatusTile'
import { ROOM_STATUS_META, ROOM_STATUS_ORDER } from './roomStatus'

function countByStatus(rooms: RoomItem[]): Record<RoomStatus, number> {
  const counts: Record<RoomStatus, number> = {
    libre: 0,
    occupee: 0,
    a_nettoyer: 0,
    en_maintenance: 0,
  }

  for (const room of rooms) {
    counts[room.operational_status] += 1
  }

  return counts
}

/**
 * Écran « Chambres » (DEC-015, DEC-016, DEC-017) : plan des chambres en deux
 * sections (« En bas », « En haut »), synthèse par état, grille tarifaire par
 * catégorie. Pensé pour téléphone et tablette : tuiles tactiles, changement
 * d'état en deux clics pour la réception.
 */
export function RoomsPage() {
  const { can } = useAuth()
  const canChangeStatus = can('rooms.status')
  const canManage = can('rooms.manage')

  const [rooms, setRooms] = useState<RoomItem[]>([])
  const [categories, setCategories] = useState<RoomCategoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null)
  const [ratesOpen, setRatesOpen] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  const reload = useCallback(() => {
    setLoading(true)
    setRefreshKey((value) => value + 1)
  }, [])

  useEffect(() => {
    let active = true

    Promise.all([listRooms(), listRoomCategories()])
      .then(([roomList, categoryList]) => {
        if (!active) {
          return
        }
        setRooms(roomList)
        setCategories(categoryList)
        setError(null)
      })
      .catch((err: unknown) => {
        if (!active) {
          return
        }
        setError(err instanceof ApiError ? err.message : 'Impossible de charger les chambres.')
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

  const selectedRoom = useMemo(
    () => rooms.find((room) => room.id === selectedRoomId) ?? null,
    [rooms, selectedRoomId],
  )

  const handleRoomUpdated = (updated: RoomItem) => {
    setRooms((current) => current.map((room) => (room.id === updated.id ? updated : room)))
  }

  const counts = countByStatus(rooms)

  return (
    <section aria-labelledby="rooms-title">
      <PageHeader
        title="Chambres"
        subtitle="État des 20 chambres et grille tarifaire par catégorie."
        actions={
          <Button
            variant="secondary"
            icon="tag"
            disabled={loading || categories.length === 0}
            onClick={() => setRatesOpen(true)}
          >
            Tarifs par catégorie
          </Button>
        }
      />

      {loading ? (
        <div role="status" className="space-y-6">
          <span className="sr-only">Chargement des chambres…</span>
          <Skeleton className="h-16 w-full rounded-2xl" />
          <Skeleton className="h-64 w-full rounded-2xl" />
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      ) : error !== null ? (
        <div className="space-y-3">
          <FormError message={error} />
          <Button variant="secondary" size="sm" onClick={reload}>
            Réessayer
          </Button>
        </div>
      ) : (
        <>
          <Card className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <ul
              aria-label="Légende des états"
              className="flex flex-wrap items-center gap-x-5 gap-y-2"
            >
              {ROOM_STATUS_ORDER.map((status) => (
                <li key={status} className="inline-flex items-center gap-2 text-xs text-texte">
                  <span
                    aria-hidden="true"
                    className={`h-3 w-3 rounded-full ${ROOM_STATUS_META[status].dotClass}`}
                  />
                  {ROOM_STATUS_META[status].label}
                </li>
              ))}
            </ul>

            <ul
              aria-label="Compteurs par état"
              className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-texte"
            >
              {ROOM_STATUS_ORDER.map((status) => (
                <li key={status} className="whitespace-nowrap">
                  {ROOM_STATUS_META[status].summaryLabel} :{' '}
                  <span className="font-bold text-titre">{counts[status]}</span>
                </li>
              ))}
            </ul>
          </Card>

          <div className="space-y-6">
            {categories.map((category) => {
              const categoryRooms = rooms.filter((room) => room.category?.code === category.code)

              return (
                <Card key={category.code} aria-labelledby={`categorie-${category.code}`}>
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <h2
                      id={`categorie-${category.code}`}
                      className="flex items-center gap-2 text-sm font-semibold text-titre"
                    >
                      <IconBase name="layers" size={16} className="text-brand-500" />
                      {category.name}
                    </h2>
                    {category.night_rate !== null && (
                      <p className="text-sm text-texte">
                        Nuit :{' '}
                        <span className="font-semibold text-titre">
                          {formatFcfa(category.night_rate)}
                        </span>
                      </p>
                    )}
                  </div>

                  {categoryRooms.length === 0 ? (
                    <EmptyState
                      icon="bed"
                      title="Aucune chambre"
                      description="Aucune chambre n'est rattachée à cette catégorie."
                    />
                  ) : (
                    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                      {categoryRooms.map((room) => (
                        <li key={room.id}>
                          <RoomStatusTile
                            room={room}
                            onOpen={(opened) => setSelectedRoomId(opened.id)}
                          />
                        </li>
                      ))}
                    </ul>
                  )}
                </Card>
              )
            })}
          </div>
        </>
      )}

      {selectedRoom !== null && (
        <RoomDetailModal
          key={selectedRoom.id}
          room={selectedRoom}
          canChangeStatus={canChangeStatus}
          canManage={canManage}
          onClose={() => setSelectedRoomId(null)}
          onUpdated={handleRoomUpdated}
        />
      )}

      <RoomRatesModal
        open={ratesOpen}
        categories={categories}
        onClose={() => setRatesOpen(false)}
      />
    </section>
  )
}
