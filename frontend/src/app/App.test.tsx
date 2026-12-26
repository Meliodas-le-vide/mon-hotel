import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it, vi } from 'vitest'

import { routes } from './router'

const healthPayload = {
  application: 'KLANMAN Hôtel',
  status: 'ok',
  timezone: 'Africa/Abidjan',
  timestamp: '2026-12-26T12:00:00+00:00',
}

function stubHealthApi() {
  vi.stubGlobal(
    'fetch',
    vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify(healthPayload), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    ),
  )
}

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  return render(<RouterProvider router={router} />)
}

describe('Routage du SPA', () => {
  it('affiche le gabarit commun et l’écran État du système sur la racine', async () => {
    stubHealthApi()

    renderAt('/')

    expect(screen.getByRole('banner')).toHaveTextContent('KLANMAN Hôtel')
    expect(screen.getByRole('navigation', { name: 'Navigation principale' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'État du système' })).toBeInTheDocument()
    expect(await screen.findByText('API joignable')).toBeInTheDocument()
  })

  it('affiche la page introuvable pour une route inconnue', () => {
    stubHealthApi()

    renderAt('/ecran-inexistant')

    expect(screen.getByRole('heading', { name: 'Page introuvable' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: "Revenir à l'état du système" })).toHaveAttribute(
      'href',
      '/',
    )
  })

  it('ramène à l’état du système depuis la page introuvable', async () => {
    stubHealthApi()

    renderAt('/ecran-inexistant')

    await userEvent.click(screen.getByRole('link', { name: "Revenir à l'état du système" }))

    expect(await screen.findByRole('heading', { name: 'État du système' })).toBeInTheDocument()
  })
})
