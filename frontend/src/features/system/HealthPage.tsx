import { StatusBadge } from '../../components/ui/StatusBadge'
import { buttonClasses } from '../../components/ui/buttonStyles'
import { useApiHealth } from '../../hooks/useApiHealth'
import { formatDateTimeFr } from '../../utils/date'

const DETAIL_ROW_CLASSES =
  'grid grid-cols-1 gap-1 border-b border-bordure pb-2 sm:grid-cols-[minmax(180px,240px)_1fr] sm:gap-4'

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
    <section aria-labelledby="health-title">
      <div className="mb-6">
        <h1 id="health-title" className="mb-2 text-2xl font-bold">
          État du système
        </h1>
        <p className="text-texte-attenue">
          Cette page vérifie la liaison entre l&apos;application et l&apos;API du logiciel. Aucune
          donnée métier n&apos;est encore affichée : les écrans hôtel, restaurant, bar et finances
          arrivent aux lots suivants.
        </p>
      </div>

      {state.status === 'loading' && (
        <p className="rounded-lg border border-bordure bg-surface p-4" role="status">
          Vérification de la liaison avec l&apos;API…
        </p>
      )}

      {state.status === 'error' && (
        <div
          className="rounded-lg border border-erreur bg-erreur-fond p-4 text-erreur"
          role="alert"
        >
          <p className="mb-4">
            <strong>Liaison impossible avec l&apos;API.</strong> {state.message}
          </p>
          <button type="button" className={buttonClasses('danger')} onClick={reload}>
            Réessayer
          </button>
        </div>
      )}

      {state.status === 'success' && (
        <div className="rounded-lg border border-bordure bg-surface p-6">
          <p className="mb-4">
            <StatusBadge tone="success" label="API joignable" />
          </p>
          <dl className="mb-4 grid gap-2">
            <div className={DETAIL_ROW_CLASSES}>
              <dt className="text-texte-attenue">Application</dt>
              <dd className="font-semibold break-words">{state.data.application}</dd>
            </div>
            <div className={DETAIL_ROW_CLASSES}>
              <dt className="text-texte-attenue">Statut renvoyé par l&apos;API</dt>
              <dd className="font-semibold break-words">{state.data.status}</dd>
            </div>
            <div className={DETAIL_ROW_CLASSES}>
              <dt className="text-texte-attenue">Fuseau horaire</dt>
              <dd className="font-semibold break-words">{state.data.timezone}</dd>
            </div>
            <div className={DETAIL_ROW_CLASSES}>
              <dt className="text-texte-attenue">Horodatage de la réponse</dt>
              <dd className="font-semibold break-words">
                {formatDateTimeFr(state.data.timestamp)}
              </dd>
            </div>
          </dl>
          <p>
            <button type="button" className={buttonClasses()} onClick={reload}>
              Vérifier à nouveau
            </button>
          </p>
        </div>
      )}
    </section>
  )
}
