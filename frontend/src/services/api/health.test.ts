import { describe, expect, it, vi } from 'vitest'

import { getApiHealth } from './health'

const payload = {
  application: 'KLANMAN Hôtel',
  status: 'ok',
  timezone: 'Africa/Abidjan',
  timestamp: '2026-12-26T12:00:00+00:00',
}

describe('getApiHealth', () => {
  it("interroge /api/health sur l'origine du SPA (proxy Vite, décision DEC-005)", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify(payload), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    vi.stubGlobal('fetch', fetchMock)

    await expect(getApiHealth()).resolves.toEqual(payload)

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/health',
      expect.objectContaining({ credentials: 'include' }),
    )
  })
})
