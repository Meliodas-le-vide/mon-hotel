import { Link } from 'react-router'

import { buttonClasses } from '../../components/ui/buttonStyles'

export function NotFoundPage() {
  return (
    <section aria-labelledby="not-found-title">
      <h1 id="not-found-title" className="mb-2 text-2xl font-bold">
        Page introuvable
      </h1>
      <p className="mb-4 text-texte-attenue">
        La page demandée n&apos;existe pas ou n&apos;est pas encore disponible.
      </p>
      <p>
        <Link className={buttonClasses()} to="/">
          Revenir à l&apos;état du système
        </Link>
      </p>
    </section>
  )
}
