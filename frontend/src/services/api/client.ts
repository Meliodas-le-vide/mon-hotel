/**
 * Client HTTP centralisé du SPA (cahier des charges §14.4).
 *
 * Tous les appels à l'API Laravel passent par cette couche :
 * - le SPA appelle l'API sur sa propre origine, le proxy Vite relaie vers
 *   Laravel en développement (décision DEC-005) ;
 * - le cookie de session Sanctum est envoyé à chaque requête ;
 * - les erreurs sont traduites en messages français sans exposer de trace
 *   technique du serveur (§13.1).
 */

const RESEAU_INDISPONIBLE =
  "Impossible de joindre l'API. Vérifiez que le serveur Laravel est démarré, puis réessayez."
const ERREUR_INATTENDUE = 'Une erreur inattendue est survenue. Veuillez réessayer.'
const REPONSE_ILLISIBLE = "La réponse de l'API est illisible."

/** Erreur d'appel à l'API : `status` vaut 0 quand l'API n'a pas répondu. */
export class ApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

type ApiFetchOptions = Omit<RequestInit, 'credentials' | 'headers'> & {
  headers?: Record<string, string>
}

function messageParStatut(status: number): string {
  switch (status) {
    case 401:
      return 'Vous devez être connecté pour accéder à cette ressource.'
    case 403:
      return "Vous n'avez pas les droits nécessaires pour effectuer cette action."
    case 404:
      return 'La ressource demandée est introuvable.'
    case 409:
      return "L'opération est en conflit avec l'état actuel des données."
    case 422:
      return 'Les données envoyées sont invalides.'
    case 429:
      return 'Trop de tentatives. Veuillez réessayer dans quelques instants.'
    default:
      return status >= 500
        ? 'Le serveur a rencontré une erreur. Veuillez réessayer.'
        : ERREUR_INATTENDUE
  }
}

/** Message lisible pour une réponse en erreur (4xx) ; jamais le détail d'un 5xx. */
async function messageErreur(response: Response): Promise<string> {
  if (response.status >= 500) {
    return messageParStatut(response.status)
  }

  try {
    const corps: unknown = await response.json()
    if (corps !== null && typeof corps === 'object' && 'message' in corps) {
      const message = (corps as { message?: unknown }).message
      if (typeof message === 'string' && message.trim() !== '') {
        return message
      }
    }
  } catch {
    // Corps absent ou non JSON : on retombe sur le message lié au code HTTP.
  }

  return messageParStatut(response.status)
}

/**
 * Envoie une requête à l'API et renvoie le corps JSON typé.
 *
 * @throws ApiError si l'API est injoignable, répond en erreur ou renvoie un
 *         corps illisible.
 */
export async function apiFetch<T>(path: string, init: ApiFetchOptions = {}): Promise<T> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(init.body ? { 'Content-Type': 'application/json' } : {}),
    ...init.headers,
  }

  let response: Response

  try {
    response = await fetch(path, { ...init, credentials: 'include', headers })
  } catch (error) {
    // Une requête annulée par l'appelant (démontage d'un écran) n'est pas une panne réseau.
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error
    }
    throw new ApiError(RESEAU_INDISPONIBLE, 0)
  }

  if (!response.ok) {
    throw new ApiError(await messageErreur(response), response.status)
  }

  if (response.status === 204) {
    return undefined as T
  }

  try {
    return (await response.json()) as T
  } catch {
    throw new ApiError(REPONSE_ILLISIBLE, response.status)
  }
}
