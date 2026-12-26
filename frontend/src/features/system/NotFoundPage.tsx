import { Link } from 'react-router'

import { buttonClasses } from '../../components/ui/buttonStyles'

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-fond px-4">
      <section aria-labelledby="not-found-title" className="max-w-md text-center">
        <h1 id="not-found-title" className="mb-2 text-2xl font-bold text-titre">
          Page introuvable
        </h1>
        <p className="mb-4 text-texte-attenue">
          La page demandée n&apos;existe pas ou n&apos;est pas encore disponible.
        </p>
        <p>
          <Link className={buttonClasses()} to="/app">
            Revenir à l&apos;accueil
          </Link>
        </p>
      </section>
    </div>
  )
}
