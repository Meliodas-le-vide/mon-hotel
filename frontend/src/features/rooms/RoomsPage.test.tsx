import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import type { RoomCategoryItem, RoomItem, RoomStatus } from '../../services/api/rooms'
import { adminUser, bodyOf, jsonResponse, mockApi, waiterUser } from '../../test/apiMock'
import type { ApiHandler } from '../../test/apiMock'
import { renderApp } from '../../test/renderApp'
import { formatFcfa } from '../../utils/currency'
import { OCCUPIED_STATE_MESSAGE } from './roomStatus'

const STATUS_LABELS: Record<RoomStatus, string> = {
  libre: 'Libre',
  occupee: 'Occupée',
  a_nettoyer: 'À nettoyer',
  en_maintenance: 'En maintenance',
}

const NOMS_EN_BAS = [
  'Katiola',
  'Ouélé',
  'Daloa',
  'Yakro',
  'Man',
  'Bouna',
  'Bouaké',
  'Soubré',
  'Daoukro',
  'Divo',
]

const NOMS_EN_HAUT = [
  'Ebimpé',
  "M'Bahiakro",
  'Bondoukou',
  'Zuénoula',
  'Adzopé',
  'Grand Alépé',
  'Konaéni',
  'Bongouanou',
  'Dimbokro',
  'Toumodi',
]

function makeRoom(
  id: number,
  name: string,
  code: string,
  categoryName: string,
  nightRate: number,
): RoomItem {
  return {
    id,
    name,
    category: { id: code === 'cat-1' ? 1 : 2, code, name: categoryName },
    floor_or_area: categoryName,
    description: null,
    operational_status: 'libre',
    operational_status_label: 'Libre',
    is_active: true,
    night_rate: nightRate,
  }
}

function buildRooms(overrides: Record<string, RoomStatus> = {}): RoomItem[] {
  const enBas = NOMS_EN_BAS.map((name, index) =>
    makeRoom(index + 1, name, 'cat-1', 'En bas', 10000),
  )
  const enHaut = NOMS_EN_HAUT.map((name, index) =>
    makeRoom(index + 11, name, 'cat-2', 'En haut', 15000),
  )

  return [...enBas, ...enHaut].map((room) => {
    const status = overrides[room.name]

    return status === undefined
      ? room
      : { ...room, operational_status: status, operational_status_label: STATUS_LABELS[status] }
  })
}

function rates(amounts: number[]): RoomCategoryItem['rates'] {
  const formulas = [
    { rate_type: 'horaire_1h', label: 'Horaire 1h', duration_value: 1, duration_unit: 'hour' },
    { rate_type: 'horaire_2h', label: 'Horaire 2h', duration_value: 2, duration_unit: 'hour' },
    { rate_type: 'horaire_3h', label: 'Horaire 3h', duration_value: 3, duration_unit: 'hour' },
    { rate_type: 'repos', label: 'Repos', duration_value: 1, duration_unit: 'day' },
    { rate_type: 'nuit', label: 'Nuit', duration_value: null, duration_unit: null },
    { rate_type: 'sejour_24h', label: 'Séjour 24h', duration_value: 24, duration_unit: 'hour' },
  ]

  return formulas.map((formula, index) => ({ ...formula, amount: amounts[index] ?? 0 }))
}

const CATEGORIES: RoomCategoryItem[] = [
  {
    id: 1,
    code: 'cat-1',
    name: 'En bas',
    description: 'Catégorie 1 — chambres situées en bas.',
    night_rate: 10000,
    rates: rates([3000, 5000, 8000, 10000, 10000, 15000]),
  },
  {
    id: 2,
    code: 'cat-2',
    name: 'En haut',
    description: 'Catégorie 2 — chambres situées en haut.',
    night_rate: 15000,
    rates: rates([5000, 10000, 15000, 15000, 15000, 20000]),
  },
]

const ROOMS = buildRooms({ Ouélé: 'occupee', Man: 'a_nettoyer', Katiola: 'en_maintenance' })

const receptionUser = {
  ...adminUser,
  id: 6,
  name: 'Réception',
  username: 'reception',
  roles: [{ code: 'reception', label: 'Réceptionniste' }],
  permissions: ['rooms.view', 'rooms.status'],
}

const managerRoomsUser = {
  ...adminUser,
  id: 7,
  name: 'Gérant',
  username: 'gerant',
  roles: [{ code: 'manager', label: 'Gérant' }],
  permissions: ['rooms.view', 'rooms.manage', 'rooms.status'],
}

/** Montant attendu avec espaces simples (jest-dom normalise les espaces du DOM). */
function fcfa(amount: number): string {
  return formatFcfa(amount).replace(/\s/g, ' ')
}

function mockRoomsApi(user: unknown, overrides: Record<string, ApiHandler> = {}) {
  return mockApi({
    'GET /api/me': () => jsonResponse({ user }),
    'GET /api/rooms': () => jsonResponse({ data: ROOMS }),
    'GET /api/room-categories': () => jsonResponse({ data: CATEGORIES }),
    ...overrides,
  })
}

describe('RoomsPage', () => {
  it('affiche les deux sections, les 20 chambres réelles et la synthèse par état', async () => {
    mockRoomsApi(receptionUser)

    renderApp('/app/chambres')

    expect(await screen.findByRole('heading', { name: 'En bas' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'En haut' })).toBeInTheDocument()

    expect(screen.getByRole('button', { name: 'Katiola — En maintenance' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Ouélé — Occupée' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Man — À nettoyer' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: "M'Bahiakro — Libre" })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Grand Alépé — Libre' })).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: / — / })).toHaveLength(20)

    const occupeeTile = screen.getByRole('button', { name: 'Ouélé — Occupée' })
    expect(occupeeTile).toHaveClass(
      'border-success-200',
      'bg-success-50',
      'text-success-700',
      'min-h-16',
    )
    expect(screen.getByRole('button', { name: 'Daloa — Libre' })).toHaveClass(
      'border-info-200',
      'bg-info-50',
      'text-info-700',
    )

    const legend = screen.getByRole('list', { name: 'Légende des états' })
    expect(legend).toHaveTextContent('Libre')
    expect(legend).toHaveTextContent('Occupée')
    expect(legend).toHaveTextContent('À nettoyer')
    expect(legend).toHaveTextContent('En maintenance')
    expect(within(legend).getByText('Occupée').closest('li')?.querySelector('span')).toHaveClass(
      'bg-success-500',
    )
    expect(within(legend).getByText('Libre').closest('li')?.querySelector('span')).toHaveClass(
      'bg-info-500',
    )

    const counters = screen.getByRole('list', { name: 'Compteurs par état' })
    expect(counters).toHaveTextContent('Libres : 17')
    expect(counters).toHaveTextContent('Occupées : 1')
    expect(counters).toHaveTextContent('À nettoyer : 1')
    expect(counters).toHaveTextContent('En maintenance : 1')

    const nav = screen.getByRole('navigation', { name: 'Hôtel' })
    expect(nav).toHaveTextContent('Chambres')
  })

  it('la réception change l’état en deux clics, sans pouvoir renommer', async () => {
    const fetchMock = mockRoomsApi(receptionUser, {
      'POST /api/rooms/3/status': (init) => {
        const body = JSON.parse(String(init?.body)) as { status: RoomStatus }

        return jsonResponse({
          data: {
            ...ROOMS[2],
            operational_status: body.status,
            operational_status_label: STATUS_LABELS[body.status],
          },
        })
      },
    })

    renderApp('/app/chambres')

    // Clic 1 : la tuile de la chambre.
    await userEvent.click(await screen.findByRole('button', { name: 'Daloa — Libre' }))

    const dialog = await screen.findByRole('dialog')
    expect(dialog).toHaveTextContent(`En bas — nuit : ${fcfa(10000)}`)
    expect(within(dialog).getByText('État actuel :')).toBeInTheDocument()
    expect(within(dialog).queryByLabelText('Nouveau nom')).not.toBeInTheDocument()
    expect(within(dialog).queryByText('Renommer la chambre')).not.toBeInTheDocument()
    expect(within(dialog).queryByRole('button', { name: 'Occupée' })).not.toBeInTheDocument()

    // Le bouton de l'état courant porte la couleur de cet état (DEC-019).
    const currentLibre = within(dialog).getByRole('button', { name: 'Libre' })
    expect(currentLibre).toBeDisabled()
    expect(currentLibre).toHaveClass('border-info-500', 'bg-info-50', 'text-info-700')

    // Clic 2 : le bouton de l'état choisi, appliqué immédiatement.
    await userEvent.click(within(dialog).getByRole('button', { name: 'À nettoyer' }))

    await waitFor(() => {
      expect(bodyOf(fetchMock, '/api/rooms/3/status')).toEqual({ status: 'a_nettoyer' })
    })
    expect(await screen.findByRole('button', { name: 'Daloa — À nettoyer' })).toBeInTheDocument()
    expect(
      await screen.findByText('État de la chambre « Daloa » : À nettoyer.'),
    ).toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: 'À nettoyer' })).toHaveClass(
      'border-warning-500',
      'bg-warning-50',
      'text-warning-700',
    )

    const counters = screen.getByRole('list', { name: 'Compteurs par état' })
    expect(counters).toHaveTextContent('Libres : 16')
    expect(counters).toHaveTextContent('À nettoyer : 2')

    await userEvent.click(within(dialog).getByRole('button', { name: 'Fermer la fenêtre' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('un gérant renomme une chambre et voit l’erreur française si le nom existe déjà', async () => {
    let renameCalls = 0
    const fetchMock = mockRoomsApi(managerRoomsUser, {
      'PATCH /api/rooms/3': () => {
        renameCalls += 1

        if (renameCalls === 1) {
          return jsonResponse(
            {
              message: 'Les données envoyées sont invalides.',
              errors: { name: ['La valeur du champ nom est déjà utilisée.'] },
            },
            422,
          )
        }

        return jsonResponse({ data: { ...ROOMS[2], name: 'Daloa Élégant' } })
      },
    })

    renderApp('/app/chambres')

    await userEvent.click(await screen.findByRole('button', { name: 'Daloa — Libre' }))
    const dialog = await screen.findByRole('dialog')
    const input = within(dialog).getByLabelText('Nouveau nom')

    await userEvent.clear(input)
    await userEvent.type(input, 'Ouélé')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Enregistrer le nom' }))

    expect(
      await within(dialog).findByText('La valeur du champ nom est déjà utilisée.'),
    ).toBeInTheDocument()

    await userEvent.clear(input)
    await userEvent.type(input, 'Daloa Élégant')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Enregistrer le nom' }))

    expect(await screen.findByRole('button', { name: 'Daloa Élégant — Libre' })).toBeInTheDocument()
    expect(bodyOf(fetchMock, '/api/rooms/3')).toEqual({ name: 'Daloa Élégant' })
    expect(await screen.findByText('Chambre renommée : « Daloa Élégant ».')).toBeInTheDocument()
  })

  it('une chambre occupée n’offre aucun changement d’état manuel', async () => {
    mockRoomsApi(receptionUser)

    renderApp('/app/chambres')

    await userEvent.click(await screen.findByRole('button', { name: 'Ouélé — Occupée' }))
    const dialog = await screen.findByRole('dialog')

    expect(within(dialog).getByText(OCCUPIED_STATE_MESSAGE)).toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: 'Libre' })).toBeDisabled()
    expect(within(dialog).getByRole('button', { name: 'À nettoyer' })).toBeDisabled()
    expect(within(dialog).getByRole('button', { name: 'En maintenance' })).toBeDisabled()
    expect(within(dialog).queryByRole('button', { name: 'Occupée' })).not.toBeInTheDocument()
  })

  it('ouvre la grille tarifaire des deux catégories', async () => {
    mockRoomsApi(receptionUser)

    renderApp('/app/chambres')
    await screen.findByRole('heading', { name: 'En bas' })

    await userEvent.click(screen.getByRole('button', { name: 'Tarifs par catégorie' }))

    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByRole('heading', { name: 'En bas' })).toBeInTheDocument()
    expect(within(dialog).getByRole('heading', { name: 'En haut' })).toBeInTheDocument()
    expect(within(dialog).getAllByText('Séjour 24h')).toHaveLength(2)
    expect(dialog).toHaveTextContent(fcfa(3000))
    expect(dialog).toHaveTextContent(fcfa(20000))

    const repos = within(dialog).getAllByText('Repos')
    expect(repos[0]?.closest('div')).toHaveTextContent(fcfa(10000))
    expect(repos[1]?.closest('div')).toHaveTextContent(fcfa(15000))

    await userEvent.click(within(dialog).getByRole('button', { name: 'Fermer' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('refuse l’écran et masque le lien pour un compte sans rooms.view', async () => {
    mockApi({
      'GET /api/me': () => jsonResponse({ user: waiterUser }),
    })

    renderApp('/app/chambres')

    expect(await screen.findByText('Accès refusé')).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Hôtel' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Chambres' })).not.toBeInTheDocument()
  })

  it('affiche une erreur française puis recharge avec « Réessayer »', async () => {
    let roomCalls = 0
    mockRoomsApi(receptionUser, {
      'GET /api/rooms': () => {
        roomCalls += 1

        return roomCalls === 1
          ? jsonResponse({ message: 'Erreur serveur.' }, 500)
          : jsonResponse({ data: ROOMS })
      },
    })

    renderApp('/app/chambres')

    expect(
      await screen.findByText('Le serveur a rencontré une erreur. Veuillez réessayer.'),
    ).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Réessayer' }))

    expect(await screen.findByRole('heading', { name: 'En bas' })).toBeInTheDocument()
  })
})
