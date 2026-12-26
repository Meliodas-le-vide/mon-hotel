import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { HealthPage } from './HealthPage'

const healthPayload = {
  application: 'KLANMAN Hôtel',
  status: 'ok',
  timezone: 'Africa/Abidjan',
  timestamp: '2026-12-26T12:00:00+00:00',
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('HealthPage', () => {
  it("affiche l'état de chargement puis les informations renvoyées par l'API", async () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockResolvedValue(jsonResponse(healthPayload)))

    render(<HealthPage />)

    expect(screen.getByRole('status')).toHaveTextContent("Vérification de la liaison avec l'API…")

    expect(await screen.findByText('API joignable')).toBeInTheDocument()
    expect(screen.getByText('KLANMAN Hôtel')).toBeInTheDocument()
    expect(screen.getByText('Africa/Abidjan')).toBeInTheDocument()
    expect(screen.getByText('ok')).toBeInTheDocument()
    expect(screen.getByText(/26 décembre 2026/)).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('affiche une erreur en français et permet de réessayer', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(jsonResponse({ message: 'SQLSTATE[HY000] détail interne' }, 500))
      .mockResolvedValueOnce(jsonResponse(healthPayload))
    vi.stubGlobal('fetch', fetchMock)

    render(<HealthPage />)

    const alerte = await screen.findByRole('alert')
    expect(alerte).toHaveTextContent("Liaison impossible avec l'API.")
    expect(alerte).toHaveTextContent('Le serveur a rencontré une erreur. Veuillez réessayer.')
    expect(alerte).not.toHaveTextContent('SQLSTATE')

    await userEvent.click(screen.getByRole('button', { name: 'Réessayer' }))

    expect(await screen.findByText('API joignable')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })
})
