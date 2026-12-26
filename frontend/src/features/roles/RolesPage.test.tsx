import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { adminUser, bodyOf, jsonResponse, mockApi } from '../../test/apiMock'
import { renderApp } from '../../test/renderApp'

const rolesFixture = [
  {
    id: 1,
    code: 'admin',
    label: 'Administrateur',
    description: null,
    permissions: ['users.manage', 'roles.manage', 'rooms.view', 'restaurant.orders.impute'],
  },
  {
    id: 2,
    code: 'reception',
    label: 'Réceptionniste',
    description: null,
    permissions: ['rooms.view'],
  },
  {
    id: 3,
    code: 'bar_manager',
    label: 'Responsable bar',
    description: null,
    permissions: ['bar.sales.create'],
  },
]

const permissionsFixture = [
  { id: 1, code: 'users.manage', label: 'Gérer les utilisateurs', module: 'Administration' },
  {
    id: 2,
    code: 'roles.manage',
    label: 'Gérer les rôles et permissions',
    module: 'Administration',
  },
  { id: 3, code: 'rooms.view', label: 'Consulter les chambres', module: 'Chambres' },
  {
    id: 4,
    code: 'restaurant.orders.impute',
    label: 'Imputer une consommation à une chambre',
    module: 'Restaurant',
  },
  { id: 5, code: 'bar.sales.create', label: 'Enregistrer une vente au bar', module: 'Bar' },
]

function mockRolesApi(extra: Record<string, () => Response> = {}) {
  return mockApi({
    'GET /api/me': () => jsonResponse({ user: adminUser }),
    'GET /api/roles': () => jsonResponse({ data: rolesFixture }),
    'GET /api/permissions': () => jsonResponse({ data: permissionsFixture }),
    ...extra,
  })
}

describe('RolesPage', () => {
  it('affiche la matrice des permissions avec les cases verrouillées (garde-fous)', async () => {
    mockRolesApi()

    renderApp('/app/roles')

    expect(await screen.findByLabelText('Réceptionniste : Consulter les chambres')).toBeChecked()

    // Garde-fou DEC-012 : le rôle administrateur conserve la gestion des comptes et des rôles.
    expect(screen.getByLabelText('Administrateur : Gérer les utilisateurs')).toBeDisabled()
    expect(screen.getByLabelText('Administrateur : Gérer les rôles et permissions')).toBeDisabled()

    // Garde-fou DEC-009 : le rôle du bar ne peut jamais recevoir l'imputation sur chambre.
    expect(
      screen.getByLabelText('Responsable bar : Imputer une consommation à une chambre'),
    ).toBeDisabled()

    // Une case ordinaire reste modifiable.
    expect(screen.getByLabelText('Réceptionniste : Enregistrer une vente au bar')).toBeEnabled()
  })

  it('coche une permission puis l’enregistre après confirmation', async () => {
    const fetchMock = mockRolesApi({
      'PUT /api/roles/2/permissions': () =>
        jsonResponse({
          data: { ...rolesFixture[1], permissions: ['bar.sales.create', 'rooms.view'] },
        }),
    })

    renderApp('/app/roles')

    const caseVente = await screen.findByLabelText('Réceptionniste : Enregistrer une vente au bar')
    await userEvent.click(caseVente)

    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer les modifications' }))

    const dialog = await screen.findByRole('dialog')
    expect(dialog).toHaveTextContent('Réceptionniste')

    await userEvent.click(within(dialog).getByRole('button', { name: 'Enregistrer' }))

    expect(
      await screen.findByText('Permissions du rôle « Réceptionniste » enregistrées.'),
    ).toBeInTheDocument()

    expect(bodyOf(fetchMock, '/api/roles/2/permissions')).toEqual({
      permissions: ['bar.sales.create', 'rooms.view'],
    })
  })
})
