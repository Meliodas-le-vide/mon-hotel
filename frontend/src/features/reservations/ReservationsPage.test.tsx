import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { bodyOf, jsonResponse, mockApi, receptionUser } from '../../test/apiMock'
import {
  paginated,
  reservationKoffiAnnulee,
  reservationKouassi,
} from '../../test/reservationFixtures'
import { renderApp } from '../../test/renderApp'

describe('ReservationsPage', () => {
  it('liste les réservations, filtre et propose les actions des réservations confirmées', async () => {
    const fetchMock = mockApi({
      'GET /api/me': () => jsonResponse({ user: receptionUser }),
      'GET /api/reservations': () =>
        jsonResponse(paginated([reservationKouassi, reservationKoffiAnnulee])),
    })

    renderApp('/app/reservations')

    const reference1 = await screen.findByText('RES-2026-0001')
    expect(reference1.closest('tr')).toHaveTextContent('Confirmée')
    expect(reference1.closest('tr')).toHaveTextContent('Awa Kouassi')

    const reference2 = screen.getByText('RES-2026-0002')
    expect(reference2.closest('tr')).toHaveTextContent('Annulée')
    expect(reference2.closest('tr')).toHaveTextContent('À calculer')

    expect(
      screen.getByRole('button', { name: 'Actions de la réservation RES-2026-0001' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Actions de la réservation RES-2026-0002' }),
    ).not.toBeInTheDocument()

    await userEvent.click(
      screen.getByRole('button', { name: 'Actions de la réservation RES-2026-0001' }),
    )
    expect(screen.getByRole('menuitem', { name: 'Modifier' })).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: 'Annuler la réservation' })).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: 'Marquer non présentée' })).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')

    expect(screen.getByText('2 éléments — page 1 sur 1')).toBeInTheDocument()

    await userEvent.type(screen.getByLabelText('Recherche'), 'Kouassi')
    await userEvent.selectOptions(screen.getByLabelText('Statut'), 'annulee')
    await userEvent.type(screen.getByLabelText('Du'), '2026-12-01')
    await userEvent.type(screen.getByLabelText('Au'), '2026-12-31')
    await userEvent.click(screen.getByRole('button', { name: 'Filtrer' }))

    const urls = fetchMock.mock.calls.map(([input]) => String(input))
    expect(urls.some((url) => url.includes('search=Kouassi'))).toBe(true)
    expect(urls.some((url) => url.includes('status=annulee'))).toBe(true)
    expect(urls.some((url) => url.includes('from=2026-12-01'))).toBe(true)
    expect(urls.some((url) => url.includes('to=2026-12-31'))).toBe(true)
  })

  it('annule une réservation après confirmation avec un motif facultatif', async () => {
    const fetchMock = mockApi({
      'GET /api/me': () => jsonResponse({ user: receptionUser }),
      'GET /api/reservations': () => jsonResponse(paginated([reservationKouassi])),
      'POST /api/reservations/1/cancel': () =>
        jsonResponse({
          data: { ...reservationKouassi, status: 'annulee', status_label: 'Annulée' },
          warnings: [],
        }),
    })

    renderApp('/app/reservations')
    await screen.findByText('RES-2026-0001')

    await userEvent.click(
      screen.getByRole('button', { name: 'Actions de la réservation RES-2026-0001' }),
    )
    await userEvent.click(screen.getByRole('menuitem', { name: 'Annuler la réservation' }))
    const dialog = await screen.findByRole('dialog')
    expect(dialog).toHaveTextContent('Annuler la réservation')

    await userEvent.type(
      within(dialog).getByLabelText("Motif de l'annulation (facultatif)"),
      'Client empêché',
    )
    await userEvent.click(within(dialog).getByRole('button', { name: "Confirmer l'annulation" }))

    expect(await screen.findByText('Réservation « RES-2026-0001 » annulée.')).toBeInTheDocument()
    expect(bodyOf(fetchMock, '/api/reservations/1/cancel')).toEqual({ reason: 'Client empêché' })
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
  })

  it('marque une réservation non présentée après confirmation', async () => {
    const fetchMock = mockApi({
      'GET /api/me': () => jsonResponse({ user: receptionUser }),
      'GET /api/reservations': () => jsonResponse(paginated([reservationKouassi])),
      'POST /api/reservations/1/no-show': () =>
        jsonResponse({
          data: { ...reservationKouassi, status: 'non_presentee', status_label: 'Non présentée' },
          warnings: [],
        }),
    })

    renderApp('/app/reservations')
    await screen.findByText('RES-2026-0001')

    await userEvent.click(
      screen.getByRole('button', { name: 'Actions de la réservation RES-2026-0001' }),
    )
    await userEvent.click(screen.getByRole('menuitem', { name: 'Marquer non présentée' }))
    const dialog = await screen.findByRole('dialog')
    expect(dialog).toHaveTextContent('Marquer comme non présentée ?')

    await userEvent.click(within(dialog).getByRole('button', { name: 'Marquer non présentée' }))

    expect(
      await screen.findByText('Réservation « RES-2026-0001 » marquée non présentée.'),
    ).toBeInTheDocument()
    await waitFor(() => {
      expect(
        fetchMock.mock.calls.some(
          ([input, init]) =>
            String(input).startsWith('/api/reservations/1/no-show') && init?.method === 'POST',
        ),
      ).toBe(true)
    })
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
  })
})
