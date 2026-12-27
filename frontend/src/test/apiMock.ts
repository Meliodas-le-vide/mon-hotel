import { vi } from 'vitest'

export type ApiHandler = (init?: RequestInit, url?: string) => Response | Promise<Response>

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

export function noContent(): Response {
  return new Response(null, { status: 204 })
}

/**
 * Simule l'API : chaque clé est « METHODE /chemin » (la query string est ignorée).
 * Toute requête non déclarée fait échouer le test avec un message clair.
 */
export function mockApi(routes: Record<string, ApiHandler>) {
  const fetchMock = vi.fn(
    async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
      const url =
        typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
      const method = (init?.method ?? 'GET').toUpperCase()
      const path = url.split('?')[0] ?? url
      const handler = routes[`${method} ${path}`]

      if (handler === undefined) {
        throw new Error(`Requête non simulée : ${method} ${path}`)
      }

      return handler(init, url)
    },
  )

  vi.stubGlobal('fetch', fetchMock)

  return fetchMock
}

/** Corps JSON du dernier appel (avec corps) envoyé vers une URL donnée. */
export function bodyOf(fetchMock: ReturnType<typeof mockApi>, url: string): unknown {
  const calls = [...fetchMock.mock.calls].reverse()

  for (const [input, init] of calls) {
    const calledUrl =
      typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url

    if (calledUrl.startsWith(url) && typeof init?.body === 'string') {
      return JSON.parse(init.body) as unknown
    }
  }

  return null
}

export const adminUser = {
  id: 1,
  name: 'Administrateur',
  username: 'admin',
  email: null,
  phone: null,
  is_active: true,
  must_change_password: false,
  roles: [{ code: 'admin', label: 'Administrateur' }],
  permissions: ['users.manage', 'roles.manage', 'audit.view'],
  created_at: '2026-12-26T10:00:00+00:00',
}

export const waiterUser = {
  id: 2,
  name: 'Serveur',
  username: 'serveur',
  email: null,
  phone: null,
  is_active: true,
  must_change_password: false,
  roles: [{ code: 'waiter', label: 'Serveur' }],
  permissions: ['restaurant.orders.create', 'bar.sales.create', 'payments.collect'],
  created_at: '2026-12-26T10:00:00+00:00',
}

export const receptionUser = {
  ...adminUser,
  id: 6,
  name: 'Réception',
  username: 'reception',
  roles: [{ code: 'reception', label: 'Réceptionniste' }],
  permissions: ['rooms.view', 'rooms.status', 'reservations.manage', 'clients.manage'],
}

export const healthPayload = {
  application: 'KLAMMAN Hôtel',
  status: 'ok',
  timezone: 'Africa/Abidjan',
  timestamp: '2026-12-26T12:00:00+00:00',
}
