import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { bodyOf, jsonResponse, mockApi, receptionUser } from '../../test/apiMock'
import {
  availabilityRooms,
  clientKoffi,
  clientKouassi,
  paginated,
  reservationKouassi,
} from '../../test/reservationFixtures'
import { renderApp } from '../../test/renderApp'

async function ouvrirNouvelleReservation() {
  renderApp('/app/reservations')
  await screen.findByText('RES-2026-0001')
  await userEvent.click(screen.getByRole('button', { name: 'Nouvelle réservation' }))

  return screen.findByRole('dialog')
}

describe('ReservationFormModal', () => {
  it('remplit la Nuit (22h → 12h le lendemain), ne propose que les chambres disponibles et affiche le montant estimé', async () => {
    const fetchMock = mockApi({
      'GET /api/me': () => jsonResponse({ user: receptionUser }),
      'GET /api/reservations': () => jsonResponse(paginated([reservationKouassi])),
      'GET /api/clients': () => jsonResponse(paginated([clientKouassi])),
      'GET /api/availability': () =>
        jsonResponse({ data: availabilityRooms, meta: { arrival: '', departure: '' } }),
      'POST /api/reservations': () => jsonResponse({ data: reservationKouassi, warnings: [] }, 201),
    })

    const dialog = await ouvrirNouvelleReservation()

    fireEvent.change(within(dialog).getByLabelText(/^Arrivée/), {
      target: { value: '2026-12-28T10:00' },
    })
    fireEvent.change(within(dialog).getByLabelText(/^Départ/), {
      target: { value: '2026-12-28T13:00' },
    })
    await userEvent.click(within(dialog).getByRole('button', { name: 'Nuit' }))

    expect(within(dialog).getByLabelText(/^Arrivée/)).toHaveValue('2026-12-28T22:00')
    expect(within(dialog).getByLabelText(/^Départ/)).toHaveValue('2026-12-29T12:00')

    const roomSelect = await within(dialog).findByLabelText(/^Chambre disponible/)
    const options = within(roomSelect)
      .getAllByRole('option')
      .map((option) => option.textContent)
    expect(options).toContain('Katiola — En bas')
    expect(options).toContain('Divo — En bas')
    expect(options).not.toContain('Daloa — En bas')

    await userEvent.selectOptions(roomSelect, '3')
    expect(
      await within(dialog).findByText(
        "Chambre en maintenance : elle devra être remise en service avant l'arrivée.",
      ),
    ).toBeInTheDocument()

    await userEvent.selectOptions(roomSelect, '1')
    await userEvent.selectOptions(within(dialog).getByLabelText(/^Client/), '1')

    expect(within(dialog).getByText(/Montant estimé/)).toHaveTextContent('10 000 FCFA')

    await userEvent.click(within(dialog).getByRole('button', { name: 'Créer la réservation' }))

    await waitFor(() => {
      expect(bodyOf(fetchMock, '/api/reservations')).toEqual({
        client_id: 1,
        room_id: 1,
        expected_arrival_at: '2026-12-28T22:00:00+00:00',
        expected_departure_at: '2026-12-29T12:00:00+00:00',
        notes: null,
      })
    })
    expect(await screen.findByText('Réservation « RES-2026-0001 » créée.')).toBeInTheDocument()
  })

  it('permet de créer un client sans quitter le formulaire', async () => {
    const fetchMock = mockApi({
      'GET /api/me': () => jsonResponse({ user: receptionUser }),
      'GET /api/reservations': () => jsonResponse(paginated([reservationKouassi])),
      'GET /api/clients': () => jsonResponse(paginated([clientKouassi])),
      'POST /api/clients': () => jsonResponse({ data: clientKoffi }, 201),
    })

    const dialog = await ouvrirNouvelleReservation()

    await userEvent.click(within(dialog).getByRole('button', { name: 'Nouveau client' }))
    const form = within(dialog).getByRole('group', { name: 'Nouveau client' })

    await userEvent.type(within(form).getByLabelText(/^Nom/), 'Koffi')
    await userEvent.type(within(form).getByLabelText(/^Téléphone/), '0102030405')
    await userEvent.click(within(form).getByRole('button', { name: 'Créer et sélectionner' }))

    await waitFor(() => {
      expect(bodyOf(fetchMock, '/api/clients')).toEqual({
        last_name: 'Koffi',
        phone: '0102030405',
        first_name: null,
        email: null,
      })
    })
    expect(await screen.findByText('Client « Yao Koffi » créé et sélectionné.')).toBeInTheDocument()
    expect(within(dialog).getByLabelText(/^Client/)).toHaveValue('2')
    expect(within(dialog).queryByRole('group', { name: 'Nouveau client' })).not.toBeInTheDocument()
  })

  it('modifie une réservation existante', async () => {
    const fetchMock = mockApi({
      'GET /api/me': () => jsonResponse({ user: receptionUser }),
      'GET /api/reservations': () => jsonResponse(paginated([reservationKouassi])),
      'GET /api/clients': () => jsonResponse(paginated([clientKouassi])),
      'GET /api/availability': () =>
        jsonResponse({ data: availabilityRooms, meta: { arrival: '', departure: '' } }),
      'PATCH /api/reservations/1': () =>
        jsonResponse({ data: { ...reservationKouassi, notes: 'Lit bébé' }, warnings: [] }),
    })

    renderApp('/app/reservations')
    await screen.findByText('RES-2026-0001')

    await userEvent.click(
      screen.getByRole('button', { name: 'Actions de la réservation RES-2026-0001' }),
    )
    await userEvent.click(screen.getByRole('menuitem', { name: 'Modifier' }))
    const dialog = await screen.findByRole('dialog')
    expect(dialog).toHaveTextContent('Modifier la réservation')

    expect(within(dialog).getByLabelText(/^Arrivée/)).toHaveValue('2026-12-28T22:00')
    expect(within(dialog).getByLabelText(/^Départ/)).toHaveValue('2026-12-29T12:00')

    await userEvent.type(within(dialog).getByLabelText('Notes'), 'Lit bébé')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Enregistrer' }))

    await waitFor(() => {
      expect(bodyOf(fetchMock, '/api/reservations/1')).toEqual({
        client_id: 1,
        room_id: 1,
        expected_arrival_at: '2026-12-28T22:00:00+00:00',
        expected_departure_at: '2026-12-29T12:00:00+00:00',
        notes: 'Lit bébé',
      })
    })
    expect(await screen.findByText('Réservation « RES-2026-0001 » modifiée.')).toBeInTheDocument()
  })
})
