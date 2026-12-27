import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { bodyOf, healthPayload, jsonResponse, mockApi, waiterUser } from '../../test/apiMock'
import { renderApp } from '../../test/renderApp'

async function remplirFormulaireMotDePasse(actuel: string, nouveau: string): Promise<void> {
  await screen.findByRole('heading', { name: 'Mon profil' })
  await userEvent.type(screen.getByLabelText(/^Mot de passe actuel/), actuel)
  await userEvent.type(screen.getByLabelText(/^Nouveau mot de passe/), nouveau)
  await userEvent.type(screen.getByLabelText(/^Confirmation/), nouveau)
  await userEvent.click(screen.getByRole('button', { name: 'Enregistrer le mot de passe' }))
}

describe('ProfilePage', () => {
  it('affiche nom et rôle en lecture seule et modifie e-mail et téléphone', async () => {
    const updatedUser = {
      ...waiterUser,
      email: 'serveur@example.test',
      phone: '+225 01 02 03 04 05',
    }

    const fetchMock = mockApi({
      'GET /api/me': () => jsonResponse({ user: waiterUser }),
      'PATCH /api/profile': () => jsonResponse({ data: updatedUser }),
    })

    renderApp('/app/profil')
    await screen.findByRole('heading', { name: 'Mon profil' })

    expect(screen.getByLabelText('Nom')).toBeDisabled()
    expect(screen.getByLabelText('Rôle')).toBeDisabled()
    expect(screen.getByLabelText('Rôle')).toHaveValue('Serveur')

    await userEvent.type(screen.getByLabelText('E-mail'), 'serveur@example.test')
    await userEvent.type(screen.getByLabelText('Téléphone'), '+225 01 02 03 04 05')
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer le profil' }))

    expect(await screen.findByText('Profil enregistré.')).toBeInTheDocument()
    expect(bodyOf(fetchMock, '/api/profile')).toEqual({
      email: 'serveur@example.test',
      phone: '+225 01 02 03 04 05',
    })
  })

  it('affiche l’erreur renvoyée par l’API pour un e-mail déjà utilisé', async () => {
    mockApi({
      'GET /api/me': () => jsonResponse({ user: { ...waiterUser, email: 'serveur@example.test' } }),
      'PATCH /api/profile': () =>
        jsonResponse(
          {
            message: 'Les données envoyées sont invalides.',
            errors: { email: ['La valeur du champ e-mail est déjà utilisée.'] },
          },
          422,
        ),
    })

    renderApp('/app/profil')
    await screen.findByRole('heading', { name: 'Mon profil' })

    await userEvent.clear(screen.getByLabelText('E-mail'))
    await userEvent.type(screen.getByLabelText('E-mail'), 'autre@example.test')
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer le profil' }))

    expect(
      await screen.findByText('La valeur du champ e-mail est déjà utilisée.'),
    ).toBeInTheDocument()
  })

  it('change le mot de passe temporaire puis ouvre l’accueil', async () => {
    let appelsMe = 0

    const fetchMock = mockApi({
      'GET /api/me': () => {
        appelsMe += 1
        return jsonResponse({ user: { ...waiterUser, must_change_password: appelsMe === 1 } })
      },
      'PUT /api/password': () => new Response(null, { status: 204 }),
      'GET /api/health': () => jsonResponse(healthPayload),
    })

    renderApp('/app/profil')

    expect(await screen.findByRole('status')).toHaveTextContent('Changement obligatoire')

    await remplirFormulaireMotDePasse('AncienMotDePasse123', 'NouveauMotDePasse456')

    expect(await screen.findByRole('heading', { name: 'Bonjour Serveur' })).toBeInTheDocument()
    expect(bodyOf(fetchMock, '/api/password')).toEqual({
      current_password: 'AncienMotDePasse123',
      password: 'NouveauMotDePasse456',
      password_confirmation: 'NouveauMotDePasse456',
    })
  })

  it('affiche l’erreur de l’API pour un mot de passe actuel incorrect', async () => {
    mockApi({
      'GET /api/me': () => jsonResponse({ user: { ...waiterUser, must_change_password: true } }),
      'PUT /api/password': () =>
        jsonResponse(
          {
            message: 'Le mot de passe actuel est incorrect.',
            errors: { current_password: ['Le mot de passe actuel est incorrect.'] },
          },
          422,
        ),
    })

    renderApp('/app/profil')
    await remplirFormulaireMotDePasse('MauvaisMotDePasse', 'NouveauMotDePasse456')

    expect(await screen.findByText('Le mot de passe actuel est incorrect.')).toBeInTheDocument()
  })
})
