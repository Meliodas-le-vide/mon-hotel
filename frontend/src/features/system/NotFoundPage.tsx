import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <section className="page" aria-labelledby="not-found-title">
      <h1 id="not-found-title">Page introuvable</h1>
      <p>La page demandée n&apos;existe pas ou n&apos;est pas encore disponible.</p>
      <p>
        <Link className="button" to="/">
          Revenir à l&apos;état du système
        </Link>
      </p>
    </section>
  )
}
