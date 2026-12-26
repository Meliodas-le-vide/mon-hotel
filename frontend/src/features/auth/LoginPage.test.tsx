import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { adminUser, healthPayload, jsonResponse, mockApi, noContent } from '../../test/apiMock'
import { renderApp } from '../../test/renderApp'

async function remplirEtValider(username: string, password: string) {
  await screen.findByRole('heading', { name: 'Connexion' })
  await userEvent.type(screen.getByLabelText(/^Nom d'utilisateur/), username)
  await userEvent.type(screen.getByLabelText(/^Mot de passe/), password)
  await userEvent.click(screen.getByRole('button', { name: /Se connecter/ }))
}

describe('LoginPage', () => {
  it('se connecte (cookie CSRF + POST /api/login) puis ouvre l’accueil', async () => {
    const fetchMock = mockApi({
      'GET /api/me': () => jsonResponse({ message: 'Non authentifié.' }, 401),
      'GET /sanctum/csrf-cookie': () => noContent(),
      'POST /api/login': () => jsonResponse({ user: adminUser }),
      'GET /api/health': () => jsonResponse(healthPayload),
    })

    renderApp('/connexion')
    await remplirEtValider('admin', 'MotDePasseTest123')

    expect(
      await screen.findByRole('heading', { name: 'Bonjour Administrateur' }),
    ).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith(
      '/sanctum/csrf-cookie',
      expect.objectContaining({ credentials: 'include' }),
    )
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/login',
      expect.objectContaining({ method: 'POST', credentials: 'include' }),
    )
  })

  it('affiche le message générique sous le champ en cas d’identifiants incorrects', async () => {
    mockApi({
      'GET /api/me': () => jsonResponse({ message: 'Non authentifié.' }, 401),
      'GET /sanctum/csrf-cookie': () => noContent(),
      'POST /api/login': () =>
        jsonResponse(
          {
            message: 'Identifiant ou mot de passe incorrect.',
            errors: { username: ['Identifiant ou mot de passe incorrect.'] },
          },
          422,
        ),
    })

    renderApp('/connexion')
    await remplirEtValider('admin', 'mauvais-mot-de-passe')

    expect(await screen.findByText('Identifiant ou mot de passe incorrect.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Connexion' })).toBeInTheDocument()
  })

  it('affiche le message de limitation des tentatives (429)', async () => {
    mockApi({
      'GET /api/me': () => jsonResponse({ message: 'Non authentifié.' }, 401),
      'GET /sanctum/csrf-cookie': () => noContent(),
      'POST /api/login': () =>
        jsonResponse(
          {
            message: 'Trop de tentatives de connexion. Veuillez réessayer dans quelques instants.',
          },
          429,
        ),
    })

    renderApp('/connexion')
    await remplirEtValider('admin', 'quelque-chose')

    expect(await screen.findByRole('alert')).toHaveTextContent('Trop de tentatives de connexion.')
  })
})
