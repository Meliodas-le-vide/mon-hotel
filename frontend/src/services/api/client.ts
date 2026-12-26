/**
 * Client HTTP centralisé du SPA (cahier des charges §14.4).
 *
 * Tous les appels à l'API Laravel passent par cette couche :
 * - le SPA appelle l'API sur sa propre origine, le proxy Vite relaie vers
 *   Laravel en développement (décision DEC-005) ;
 * - le cookie de session Sanctum est envoyé à chaque requête ;
 * - les requêtes mutantes portent le jeton CSRF `XSRF-TOKEN` dans l'en-tête
 *   `X-XSRF-TOKEN` (session Sanctum *stateful*, §13.1) ;
 * - les erreurs sont traduites en messages français sans exposer de trace
 *   technique du serveur (§13.1), avec les erreurs de champ pour les 422.
 */

const RESEAU_INDISPONIBLE =
  "Impossible de joindre l'API. Vérifiez que le serveur Laravel est démarré, puis réessayez."
const ERREUR_INATTENDUE = 'Une erreur inattendue est survenue. Veuillez réessayer.'
const REPONSE_ILLISIBLE = "La réponse de l'API est illisible."
const METHODES_SANS_CSRF = ['GET', 'HEAD', 'OPTIONS']

/** Erreur d'appel à l'API : `status` vaut 0 quand l'API n'a pas répondu. */
export class ApiError extends Error {
  readonly status: number

  /** Erreurs de validation par champ (422), telles que renvoyées par Laravel. */
  readonly errors: Record<string, string[]>

  /** Code métier éventuel (`password_change_required`…). */
  readonly code: string | null

  constructor(
    message: string,
    status: number,
    errors: Record<string, string[]> = {},
    code: string | null = null,
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
    this.code = code
  }

  /** Premier message d'erreur associé à un champ, s'il existe. */
  fieldError(field: string): string | null {
    return this.errors[field]?.[0] ?? null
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

function lireCookie(nom: string): string | null {
  if (typeof document === 'undefined') {
    return null
  }

  const ligne = document.cookie.split('; ').find((element) => element.startsWith(`${nom}=`))

  return ligne ? decodeURIComponent(ligne.slice(nom.length + 1)) : null
}

/**
 * Demande le cookie CSRF Sanctum (`/sanctum/csrf-cookie`).
 * À appeler avant la première requête mutante (connexion notamment).
 */
export async function ensureCsrfCookie(): Promise<void> {
  await fetch('/sanctum/csrf-cookie', {
    credentials: 'include',
    headers: { Accept: 'application/json' },
  })
}

/** Transforme une réponse en erreur : message français, champs et code éventuels. */
async function versApiError(response: Response): Promise<ApiError> {
  if (response.status >= 500) {
    return new ApiError(messageParStatut(response.status), response.status)
  }

  try {
    const corps: unknown = await response.json()

    if (corps !== null && typeof corps === 'object') {
      const donnees = corps as { message?: unknown; errors?: unknown; code?: unknown }

      const errors: Record<string, string[]> = {}
      if (donnees.errors !== null && typeof donnees.errors === 'object') {
        for (const [champ, valeur] of Object.entries(donnees.errors as Record<string, unknown>)) {
          if (Array.isArray(valeur)) {
            errors[champ] = valeur.map(String)
          }
        }
      }

      const message =
        typeof donnees.message === 'string' && donnees.message.trim() !== ''
          ? donnees.message
          : messageParStatut(response.status)

      const code = typeof donnees.code === 'string' ? donnees.code : null

      return new ApiError(message, response.status, errors, code)
    }
  } catch {
    // Corps absent ou non JSON : on retombe sur le message lié au code HTTP.
  }

  return new ApiError(messageParStatut(response.status), response.status)
}

/**
 * Envoie une requête à l'API et renvoie le corps JSON typé.
 *
 * @throws ApiError si l'API est injoignable, répond en erreur ou renvoie un
 *         corps illisible.
 */
export async function apiFetch<T>(path: string, init: ApiFetchOptions = {}): Promise<T> {
  const methode = (init.method ?? 'GET').toUpperCase()

  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(init.body ? { 'Content-Type': 'application/json' } : {}),
  }

  if (!METHODES_SANS_CSRF.includes(methode)) {
    const jeton = lireCookie('XSRF-TOKEN')
    if (jeton !== null) {
      headers['X-XSRF-TOKEN'] = jeton
    }
  }

  Object.assign(headers, init.headers)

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
    throw await versApiError(response)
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
