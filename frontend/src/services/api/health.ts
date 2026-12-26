import { apiFetch } from './client'

/** Réponse de `GET /api/health` exposée par le backend Laravel (lot 0, étape E2). */
export type ApiHealth = {
  application: string
  status: string
  timezone: string
  timestamp: string
}

/** Interroge le point de santé de l'API via le proxy Vite (décision DEC-005). */
export function getApiHealth(signal?: AbortSignal): Promise<ApiHealth> {
  return apiFetch<ApiHealth>('/api/health', { signal })
}
