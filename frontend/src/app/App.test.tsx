import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import {
  adminUser,
  healthPayload,
  jsonResponse,
  mockApi,
  noContent,
  waiterUser,
} from '../test/apiMock'
import { renderApp } from '../test/renderApp'

describe('Routage et gardes du SPA', () => {
  it('redirige un visiteur non connecté vers la connexion', async () => {
    mockApi({
      'GET /api/me': () => jsonResponse({ message: 'Non authentifié.' }, 401),
    })

    renderApp('/app')

    expect(await screen.findByRole('heading', { name: 'Connexion' })).toBeInTheDocument()
    expect(screen.getByLabelText(/^Nom d'utilisateur/)).toBeInTheDocument()
    expect(screen.getByLabelText(/^Mot de passe/)).toBeInTheDocument()
  })

  it('affiche l’accueil, la liaison API et la navigation d’un administrateur', async () => {
    mockApi({
      'GET /api/me': () => jsonResponse({ user: adminUser }),
      'GET /api/health': () => jsonResponse(healthPayload),
    })

    renderApp('/app')

    expect(
      await screen.findByRole('heading', { name: 'Bonjour Administrateur' }),
    ).toBeInTheDocument()
    expect(await screen.findByText('API joignable')).toBeInTheDocument()

    const navigation = screen.getByRole('navigation', { name: 'Administration' })
    expect(navigation).toHaveTextContent('Utilisateurs')
    expect(navigation).toHaveTextContent('Rôles & permissions')
    expect(navigation).toHaveTextContent("Journal d'audit")
    expect(navigation).toHaveTextContent('État du système')
  })

  it('impose le changement de mot de passe à la première connexion', async () => {
    mockApi({
      'GET /api/me': () => jsonResponse({ user: { ...waiterUser, must_change_password: true } }),
    })

    renderApp('/app')

    expect(await screen.findByRole('heading', { name: 'Mon mot de passe' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Changement obligatoire')
    expect(screen.queryByText('Accès rapides')).not.toBeInTheDocument()
  })

  it('refuse l’accès à un écran non autorisé sans afficher de lien mort', async () => {
    mockApi({
      'GET /api/me': () => jsonResponse({ user: waiterUser }),
    })

    renderApp('/app/utilisateurs')

    expect(await screen.findByText('Accès refusé')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Utilisateurs' })).not.toBeInTheDocument()
    // Le serveur n'est pas autorisé à afficher l'état du système (réservé admin).
    expect(screen.queryByRole('link', { name: 'État du système' })).not.toBeInTheDocument()
  })

  it('affiche la page introuvable pour une route inconnue', async () => {
    mockApi({
      'GET /api/me': () => jsonResponse({ message: 'Non authentifié.' }, 401),
    })

    renderApp('/ecran-inexistant')

    expect(await screen.findByRole('heading', { name: 'Page introuvable' })).toBeInTheDocument()
  })

  it('la déconnexion ramène à l’écran de connexion', async () => {
    const fetchMock = mockApi({
      'GET /api/me': () => jsonResponse({ user: adminUser }),
      'GET /api/health': () => jsonResponse(healthPayload),
      'POST /api/logout': () => noContent(),
    })

    renderApp('/app')

    expect(
      await screen.findByRole('heading', { name: /Bonjour Administrateur/ }),
    ).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Déconnexion' }))

    expect(await screen.findByRole('heading', { name: 'Connexion' })).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/logout',
      expect.objectContaining({ method: 'POST' }),
    )
  })
})
