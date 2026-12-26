import { StatusBadge } from '../../components/ui/StatusBadge'
import { useApiHealth } from '../../hooks/useApiHealth'
import { formatDateTimeFr } from '../../utils/date'

/**
 * Écran de l'étape E4 : vérifie la liaison entre le SPA et l'API Laravel.
 *
 * Aucune donnée métier n'est affichée : les écrans hôtel, restaurant, bar et
 * finances arrivent avec les lots suivants. Les trois états du cahier des
 * charges §4.2 (chargement, succès, erreur) sont couverts.
 */
export function HealthPage() {
  const { state, reload } = useApiHealth()

  return (
    <section className="page" aria-labelledby="health-title">
      <div className="page__header">
        <h1 id="health-title">État du système</h1>
        <p className="page__intro">
          Cette page vérifie la liaison entre l&apos;application et l&apos;API du logiciel. Aucune
          donnée métier n&apos;est encore affichée : les écrans hôtel, restaurant, bar et finances
          arrivent aux lots suivants.
        </p>
      </div>

      {state.status === 'loading' && (
        <p className="message" role="status">
          Vérification de la liaison avec l&apos;API…
        </p>
      )}

      {state.status === 'error' && (
        <div className="message message--error" role="alert">
          <p>
            <strong>Liaison impossible avec l&apos;API.</strong> {state.message}
          </p>
          <button type="button" className="button" onClick={reload}>
            Réessayer
          </button>
        </div>
      )}

      {state.status === 'success' && (
        <div className="card">
          <p>
            <StatusBadge tone="success" label="API joignable" />
          </p>
          <dl className="details">
            <div className="details__row">
              <dt>Application</dt>
              <dd>{state.data.application}</dd>
            </div>
            <div className="details__row">
              <dt>Statut renvoyé par l&apos;API</dt>
              <dd>{state.data.status}</dd>
            </div>
            <div className="details__row">
              <dt>Fuseau horaire</dt>
              <dd>{state.data.timezone}</dd>
            </div>
            <div className="details__row">
              <dt>Horodatage de la réponse</dt>
              <dd>{formatDateTimeFr(state.data.timestamp)}</dd>
            </div>
          </dl>
          <p>
            <button type="button" className="button" onClick={reload}>
              Vérifier à nouveau
            </button>
          </p>
        </div>
      )}
    </section>
  )
}
