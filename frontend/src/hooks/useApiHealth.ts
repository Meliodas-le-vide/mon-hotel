import { useCallback, useEffect, useState } from 'react'

import { ApiError } from '../services/api/client'
import { getApiHealth } from '../services/api/health'
import type { ApiHealth } from '../services/api/health'

/** États d'écran prévus par le cahier des charges §4.2 (chargement, succès, erreur). */
export type ApiHealthState =
  | { status: 'loading' }
  | { status: 'success'; data: ApiHealth }
  | { status: 'error'; message: string }

/** Interroge le point de santé de l'API et expose l'état de l'écran. */
export function useApiHealth() {
  const [state, setState] = useState<ApiHealthState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    getApiHealth(controller.signal)
      .then((data) => {
        if (active) {
          setState({ status: 'success', data })
        }
      })
      .catch((error: unknown) => {
        if (!active) {
          return
        }
        setState({
          status: 'error',
          message:
            error instanceof ApiError
              ? error.message
              : 'Une erreur inattendue est survenue. Veuillez réessayer.',
        })
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [attempt])

  const reload = useCallback(() => {
    // L'état « chargement » est posé ici (et non dans l'effet) pour éviter les
    // rendus en cascade ; le compteur d'essai déclenche une nouvelle requête.
    setState({ status: 'loading' })
    setAttempt((value) => value + 1)
  }, [])

  return { state, reload }
}
