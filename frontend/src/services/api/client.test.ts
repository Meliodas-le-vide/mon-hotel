import { afterEach, describe, expect, it, vi } from 'vitest'

import { ApiError, apiFetch, ensureCsrfCookie } from './client'

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

function effacerCookieCsrf(): void {
  document.cookie = 'XSRF-TOKEN=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/'
}

describe('apiFetch', () => {
  afterEach(() => {
    effacerCookieCsrf()
  })

  it('envoie le cookie de session Sanctum et accepte une réponse JSON', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(jsonResponse({ application: 'KLANMAN Hôtel', status: 'ok' }))
    vi.stubGlobal('fetch', fetchMock)

    await expect(apiFetch('/api/health')).resolves.toEqual({
      application: 'KLANMAN Hôtel',
      status: 'ok',
    })

    expect(fetchMock).toHaveBeenCalledWith('/api/health', {
      credentials: 'include',
      headers: { Accept: 'application/json' },
    })
  })

  it("ajoute l'en-tête JSON quand un corps est envoyé", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse({ id: 1 }, 201))
    vi.stubGlobal('fetch', fetchMock)

    await apiFetch('/api/exemple', { method: 'POST', body: JSON.stringify({ nom: 'Test' }) })

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/exemple',
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      }),
    )
  })

  it('ajoute le jeton CSRF du cookie XSRF-TOKEN aux requêtes mutantes', async () => {
    document.cookie = 'XSRF-TOKEN=jeton-csrf-test; path=/'

    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse({ ok: true }))
    vi.stubGlobal('fetch', fetchMock)

    await apiFetch('/api/exemple', { method: 'PUT', body: JSON.stringify({ a: 1 }) })

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/exemple',
      expect.objectContaining({
        headers: expect.objectContaining({ 'X-XSRF-TOKEN': 'jeton-csrf-test' }),
      }),
    )
  })

  it('signale une API injoignable avec un message en français', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockRejectedValue(new TypeError('Failed to fetch')),
    )

    await expect(apiFetch('/api/health')).rejects.toMatchObject({
      name: 'ApiError',
      status: 0,
      message:
        "Impossible de joindre l'API. Vérifiez que le serveur Laravel est démarré, puis réessayez.",
    })
  })

  it("ne divulgue jamais le détail technique d'une erreur serveur", async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn<typeof fetch>()
        .mockResolvedValue(jsonResponse({ message: 'SQLSTATE[HY000] détail interne' }, 500)),
    )

    const erreur = await apiFetch('/api/health').catch((error: unknown) => error)

    expect(erreur).toBeInstanceOf(ApiError)
    expect(erreur).toMatchObject({
      status: 500,
      message: 'Le serveur a rencontré une erreur. Veuillez réessayer.',
    })
    expect((erreur as ApiError).message).not.toContain('SQLSTATE')
  })

  it("reprend le message français et les erreurs de champ d'une validation (422)", async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockResolvedValue(
        jsonResponse(
          {
            message: 'Le nom est obligatoire.',
            errors: { name: ['Le nom est obligatoire.'], username: ['Identifiant déjà utilisé.'] },
          },
          422,
        ),
      ),
    )

    const erreur = await apiFetch('/api/exemple').catch((error: unknown) => error)

    expect(erreur).toMatchObject({ status: 422, message: 'Le nom est obligatoire.' })
    expect((erreur as ApiError).fieldError('username')).toBe('Identifiant déjà utilisé.')
    expect((erreur as ApiError).fieldError('inconnu')).toBeNull()
  })

  it('expose le code métier renvoyé par l’API (mot de passe temporaire)', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockResolvedValue(
        jsonResponse(
          {
            message: "Vous devez d'abord changer votre mot de passe.",
            code: 'password_change_required',
          },
          403,
        ),
      ),
    )

    const erreur = await apiFetch('/api/users').catch((error: unknown) => error)

    expect(erreur).toMatchObject({
      status: 403,
      code: 'password_change_required',
      message: "Vous devez d'abord changer votre mot de passe.",
    })
  })

  it('renvoie undefined pour une réponse sans contenu (204)', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 204 })),
    )

    await expect(apiFetch('/api/exemple')).resolves.toBeUndefined()
  })

  it('demande le cookie CSRF Sanctum via /sanctum/csrf-cookie', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 204 }))
    vi.stubGlobal('fetch', fetchMock)

    await ensureCsrfCookie()

    expect(fetchMock).toHaveBeenCalledWith(
      '/sanctum/csrf-cookie',
      expect.objectContaining({ credentials: 'include' }),
    )
  })
})
