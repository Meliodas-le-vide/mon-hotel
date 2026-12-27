import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { bodyOf, jsonResponse, mockApi, receptionUser } from '../../test/apiMock'
import {
  clientKoffi,
  clientKouassi,
  paginated,
  reservationKouassi,
} from '../../test/reservationFixtures'
import { renderApp } from '../../test/renderApp'

function mockClientsList(
  rows = [clientKouassi, clientKoffi],
  meta: { current_page?: number; last_page?: number; total?: number } = {},
) {
  return mockApi({
    'GET /api/me': () => jsonResponse({ user: receptionUser }),
    'GET /api/clients': () => jsonResponse(paginated(rows, meta)),
  })
}

describe('ClientsPage', () => {
  it('liste les clients en cartes avec initiales, téléphone et nombre de réservations', async () => {
    mockClientsList()

    renderApp('/app/clients')

    const card = await screen.findByRole('button', { name: /Awa Kouassi/ })
    expect(card).toHaveTextContent('AK')
    expect(card).toHaveTextContent('Awa Kouassi')
    expect(card).toHaveTextContent('+225 07 07 07 07 07')
    expect(card).toHaveTextContent('1 réservation')

    const emptyCard = screen.getByRole('button', { name: /Yao Koffi/ })
    expect(emptyCard).toHaveTextContent('0 réservation')

    expect(screen.getByText('2 clients')).toBeInTheDocument()
    expect(screen.getByText('2 éléments — page 1 sur 1')).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Hôtel' })).toHaveTextContent('Clients')
  })

  it('transmet la recherche et la pagination à l’API', async () => {
    const fetchMock = mockClientsList([clientKouassi], {
      current_page: 1,
      last_page: 2,
      total: 20,
    })

    renderApp('/app/clients')
    await screen.findByRole('button', { name: /Awa Kouassi/ })

    await userEvent.type(screen.getByLabelText('Rechercher un client'), 'Kouassi')
    await userEvent.click(screen.getByRole('button', { name: 'Rechercher' }))

    const urls = () => fetchMock.mock.calls.map(([input]) => String(input))
    expect(urls().some((url) => url.includes('search=Kouassi'))).toBe(true)

    await userEvent.click(screen.getByRole('button', { name: 'Suivant' }))
    expect(urls().some((url) => url.includes('page=2'))).toBe(true)
  })

  it('crée un client depuis la fenêtre « Nouveau client »', async () => {
    const fetchMock = mockApi({
      'GET /api/me': () => jsonResponse({ user: receptionUser }),
      'GET /api/clients': () => jsonResponse(paginated([clientKouassi])),
      'POST /api/clients': () => jsonResponse({ data: clientKoffi }, 201),
    })

    renderApp('/app/clients')
    await screen.findByRole('button', { name: /Awa Kouassi/ })

    await userEvent.click(screen.getByRole('button', { name: 'Nouveau client' }))
    const dialog = await screen.findByRole('dialog')
    expect(dialog).toHaveTextContent('Nouveau client')

    await userEvent.type(within(dialog).getByLabelText(/^Nom/), 'Koffi')
    await userEvent.type(within(dialog).getByLabelText(/^Téléphone/), '0102030405')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Créer le client' }))

    expect(await screen.findByText('Client créé.')).toBeInTheDocument()
    expect(bodyOf(fetchMock, '/api/clients')).toEqual({
      last_name: 'Koffi',
      phone: '0102030405',
      first_name: null,
      email: null,
      address: null,
      identity_document_type: null,
      identity_document_number: null,
      notes: null,
    })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('ouvre la fiche client avec l’historique des réservations', async () => {
    mockApi({
      'GET /api/me': () => jsonResponse({ user: receptionUser }),
      'GET /api/clients': () => jsonResponse(paginated([clientKouassi])),
      'GET /api/clients/1': () =>
        jsonResponse({
          data: { ...clientKouassi, reservations: [reservationKouassi] },
        }),
    })

    renderApp('/app/clients')

    await userEvent.click(await screen.findByRole('button', { name: /Awa Kouassi/ }))

    const dialog = await screen.findByRole('dialog')
    expect(dialog).toHaveTextContent('Fiche client')
    expect(await within(dialog).findByText('Historique des réservations')).toBeInTheDocument()
    expect(dialog).toHaveTextContent('RES-2026-0001 · Katiola')
    expect(dialog).toHaveTextContent('Confirmée')

    await userEvent.click(within(dialog).getByRole('button', { name: 'Modifier' }))
    expect(await screen.findByRole('dialog')).toHaveTextContent('Modifier le client')
  })
})
