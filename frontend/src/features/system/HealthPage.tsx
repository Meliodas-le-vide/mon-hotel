import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { useApiHealth } from '../../hooks/useApiHealth'
import { formatDateTimeFr } from '../../utils/date'

const DETAIL_ROW_CLASSES =
  'grid grid-cols-1 gap-1 border-b border-bordure pb-2 sm:grid-cols-[minmax(180px,240px)_1fr] sm:gap-4'

/**
 * Écran « État du système » (lot 0, déplacé dans l'espace interne au lot 1) :
 * vérifie la liaison entre le SPA et l'API Laravel. Aucune donnée métier.
 */
export function HealthPage() {
  const { state, reload } = useApiHealth()

  return (
    <section aria-labelledby="health-title">
      <PageHeader
        title="État du système"
        subtitle="Vérification de la liaison entre l'application et l'API. Aucune donnée métier n'est affichée ici."
      />

      {state.status === 'loading' && (
        <Card role="status">
          <p>Vérification de la liaison avec l&apos;API…</p>
        </Card>
      )}

      {state.status === 'error' && (
        <div
          className="rounded-2xl border border-error-500 bg-error-50 p-5 text-error-700"
          role="alert"
        >
          <p className="mb-4">
            <strong>Liaison impossible avec l&apos;API.</strong> {state.message}
          </p>
          <Button variant="danger" onClick={reload}>
            Réessayer
          </Button>
        </div>
      )}

      {state.status === 'success' && (
        <Card>
          <p className="mb-4">
            <Badge tone="success" dot>
              API joignable
            </Badge>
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
          <Button variant="secondary" onClick={reload}>
            Vérifier à nouveau
          </Button>
        </Card>
      )}
    </section>
  )
}
