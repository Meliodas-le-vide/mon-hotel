import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { adminUser, bodyOf, jsonResponse, mockApi } from '../../test/apiMock'
import { renderApp } from '../../test/renderApp'

const receptionUser = {
  id: 3,
  name: 'Réception',
  username: 'reception',
  email: null,
  is_active: true,
  must_change_password: true,
  roles: [{ code: 'reception', label: 'Réceptionniste' }],
  created_at: null,
}

const inactiveUser = {
  id: 4,
  name: 'Ancien Serveur',
  username: 'ancien',
  email: 'ancien@exemple.test',
  is_active: false,
  must_change_password: false,
  roles: [{ code: 'waiter', label: 'Serveur' }],
  created_at: null,
}

function listeUtilisateurs(rows: unknown[]) {
  return {
    data: rows,
    meta: { current_page: 1, last_page: 1, per_page: 15, total: rows.length },
    links: { first: null, last: null, prev: null, next: null },
  }
}

const rolesFixture = [
  { id: 1, code: 'admin', label: 'Administrateur', description: null, permissions: [] },
  { id: 3, code: 'reception', label: 'Réceptionniste', description: null, permissions: [] },
]

describe('UsersPage', () => {
  it('liste les comptes avec rôles, état et pagination', async () => {
    mockApi({
      'GET /api/me': () => jsonResponse({ user: adminUser }),
      'GET /api/users': () => jsonResponse(listeUtilisateurs([receptionUser, inactiveUser])),
      'GET /api/roles': () => jsonResponse({ data: rolesFixture }),
    })

    renderApp('/app/utilisateurs')

    expect(await screen.findByText('reception')).toBeInTheDocument()
    expect(screen.getByText('Actif')).toBeInTheDocument()
    expect(screen.getByText('Inactif')).toBeInTheDocument()
    expect(screen.getByText('2 éléments — page 1 sur 1')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Actions du compte ancien' }))
    expect(screen.getByRole('menuitem', { name: 'Réactiver le compte' })).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: 'Modifier' })).toBeInTheDocument()
    expect(
      screen.getByRole('menuitem', { name: 'Réinitialiser le mot de passe' }),
    ).toBeInTheDocument()
  })

  it('désactive un compte après confirmation', async () => {
    const fetchMock = mockApi({
      'GET /api/me': () => jsonResponse({ user: adminUser }),
      'GET /api/roles': () => jsonResponse({ data: rolesFixture }),
      'GET /api/users': () => jsonResponse(listeUtilisateurs([receptionUser])),
      'POST /api/users/3/deactivate': () =>
        jsonResponse({ data: { ...receptionUser, is_active: false } }),
    })

    renderApp('/app/utilisateurs')
    await screen.findByText('reception')

    await userEvent.click(screen.getByRole('button', { name: 'Actions du compte reception' }))
    await userEvent.click(screen.getByRole('menuitem', { name: 'Désactiver le compte' }))

    const dialog = await screen.findByRole('dialog')
    expect(dialog).toHaveTextContent('Désactiver le compte')

    await userEvent.click(within(dialog).getByRole('button', { name: 'Désactiver le compte' }))

    expect(await screen.findByText('Compte « reception » désactivé.')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/users/3/deactivate',
      expect.objectContaining({ method: 'POST' }),
    )
  })

  it('crée un compte via la fenêtre « Nouveau compte »', async () => {
    const fetchMock = mockApi({
      'GET /api/me': () => jsonResponse({ user: adminUser }),
      'GET /api/roles': () => jsonResponse({ data: rolesFixture }),
      'GET /api/users': () => jsonResponse(listeUtilisateurs([receptionUser])),
      'POST /api/users': () =>
        jsonResponse({ data: { ...receptionUser, id: 9, username: 'nouveau' } }, 201),
    })

    renderApp('/app/utilisateurs')
    await screen.findByText('reception')

    await userEvent.click(screen.getByRole('button', { name: 'Nouveau compte' }))
    const dialog = await screen.findByRole('dialog')

    await userEvent.type(within(dialog).getByLabelText(/^Nom \*$/), 'Nouveau Compte')
    await userEvent.type(within(dialog).getByLabelText(/^Nom d'utilisateur/), 'nouveau')
    await userEvent.click(within(dialog).getByLabelText('Réceptionniste'))
    await userEvent.type(within(dialog).getByLabelText(/^Mot de passe temporaire/), 'MotDePasse123')
    await userEvent.type(within(dialog).getByLabelText(/^Confirmation/), 'MotDePasse123')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Créer le compte' }))

    expect(await screen.findByText(/Compte créé/)).toBeInTheDocument()
    expect(bodyOf(fetchMock, '/api/users')).toMatchObject({
      name: 'Nouveau Compte',
      username: 'nouveau',
      roles: ['reception'],
      password: 'MotDePasse123',
      password_confirmation: 'MotDePasse123',
    })
  })
})
