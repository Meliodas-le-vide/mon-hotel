import { NavLink, Outlet } from 'react-router'

import { APP_NAME } from '../../app/config'

/**
 * Gabarit commun du SPA : en-tête, navigation principale et pied de page.
 *
 * La navigation complète du cahier des charges §4.1 sera ajoutée lot par lot,
 * en même temps que les écrans correspondants.
 */
export function AppLayout() {
  return (
    <div className="app">
      <header className="app__header">
        <div className="app__brand">
          <p className="app__name">{APP_NAME}</p>
          <p className="app__tagline">Gestion de l&apos;hôtel, du restaurant et du bar</p>
        </div>
        <nav className="app__nav" aria-label="Navigation principale">
          <NavLink
            to="/"
            end
            className={({ isActive }) => (isActive ? 'app__link app__link--active' : 'app__link')}
          >
            État du système
          </NavLink>
        </nav>
      </header>

      <main className="app__main">
        <Outlet />
      </main>

      <footer className="app__footer">
        <p>Lot 0 — socle technique. Application interne, interface en français.</p>
      </footer>
    </div>
  )
}
