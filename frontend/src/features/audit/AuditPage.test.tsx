import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { adminUser, jsonResponse, mockApi } from '../../test/apiMock'
import { renderApp } from '../../test/renderApp'

const entry = {
  id: 1,
  created_at: '2026-12-26T12:00:00+00:00',
  user: { id: 1, name: 'Administrateur', username: 'admin' },
  actor_username: 'admin',
  action: 'auth.login',
  entity: 'user',
  entity_id: '1',
  old_values: {},
  new_values: { username: 'admin' },
  ip_address: '127.0.0.1',
  user_agent: 'Vitest',
  request_id: 'req-audit-0001',
}

function listeAudit(rows: unknown[]) {
  return {
    data: rows,
    meta: { current_page: 1, last_page: 1, per_page: 25, total: rows.length },
    links: { first: null, last: null, prev: null, next: null },
  }
}

const managerUser = {
  ...adminUser,
  id: 5,
  name: 'Gérant',
  username: 'gerant',
  roles: [{ code: 'manager', label: 'Gérant' }],
  permissions: ['audit.view'],
}

describe('AuditPage', () => {
  it('liste les événements et ouvre la fenêtre de détail', async () => {
    mockApi({
      'GET /api/me': () => jsonResponse({ user: adminUser }),
      'GET /api/audit-logs': () => jsonResponse(listeAudit([entry])),
      'GET /api/users': () =>
        jsonResponse({
          data: [{ id: 1, name: 'Administrateur', username: 'admin' }],
          meta: { current_page: 1, last_page: 1, per_page: 15, total: 1 },
          links: { first: null, last: null, prev: null, next: null },
        }),
    })

    renderApp('/app/audit')

    expect(
      await screen.findByRole('button', { name: "Voir le détail de l'événement 1" }),
    ).toBeInTheDocument()
    expect(screen.getByText('auth.login')).toBeInTheDocument()
    expect(screen.getByText('1 élément — page 1 sur 1')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: "Voir le détail de l'événement 1" }))

    const dialog = await screen.findByRole('dialog')
    expect(dialog).toHaveTextContent('Événement #1')
    expect(dialog).toHaveTextContent('req-audit-0001')
    expect(dialog).toHaveTextContent('Nouvelles valeurs')
    expect(dialog).toHaveTextContent('"username": "admin"')

    await userEvent.click(within(dialog).getByRole('button', { name: 'Fermer' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('transmet les filtres action, période et utilisateur à l’API', async () => {
    const fetchMock = mockApi({
      'GET /api/me': () => jsonResponse({ user: adminUser }),
      'GET /api/audit-logs': () => jsonResponse(listeAudit([entry])),
      'GET /api/users': () =>
        jsonResponse({
          data: [{ id: 1, name: 'Administrateur', username: 'admin' }],
          meta: { current_page: 1, last_page: 1, per_page: 15, total: 1 },
          links: { first: null, last: null, prev: null, next: null },
        }),
    })

    renderApp('/app/audit')
    await screen.findByRole('button', { name: "Voir le détail de l'événement 1" })

    await userEvent.selectOptions(screen.getByLabelText('Action'), 'auth.login')
    await userEvent.selectOptions(screen.getByLabelText('Utilisateur'), '1')
    await userEvent.type(screen.getByLabelText('Du'), '2026-12-01')
    await userEvent.type(screen.getByLabelText('Au'), '2026-12-26')
    await userEvent.click(screen.getByRole('button', { name: 'Filtrer' }))

    const urls = fetchMock.mock.calls.map(([input]) => String(input))
    expect(urls.some((url) => url.includes('action=auth.login'))).toBe(true)
    expect(urls.some((url) => url.includes('user=1'))).toBe(true)
    expect(urls.some((url) => url.includes('from=2026-12-01'))).toBe(true)
    expect(urls.some((url) => url.includes('to=2026-12-26'))).toBe(true)
  })

  it('masque le filtre utilisateur pour un gérant sans gestion des comptes', async () => {
    const fetchMock = mockApi({
      'GET /api/me': () => jsonResponse({ user: managerUser }),
      'GET /api/audit-logs': () => jsonResponse(listeAudit([entry])),
    })

    renderApp('/app/audit')
    await screen.findByRole('button', { name: "Voir le détail de l'événement 1" })

    expect(screen.queryByLabelText('Utilisateur')).not.toBeInTheDocument()
    expect(
      screen.getByText('Le filtre par utilisateur est réservé aux administrateurs.'),
    ).toBeInTheDocument()
    expect(fetchMock.mock.calls.some(([input]) => String(input).startsWith('/api/users'))).toBe(
      false,
    )
  })
})
