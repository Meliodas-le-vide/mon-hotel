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
    <div className="flex min-h-screen flex-col">
      <header className="flex flex-wrap items-center justify-between gap-4 bg-primaire px-4 py-4 text-white sm:px-8">
        <div className="flex flex-col">
          <p className="text-xl font-bold">{APP_NAME}</p>
          <p className="text-sm text-sky-100">Gestion de l&apos;hôtel, du restaurant et du bar</p>
        </div>
        <nav className="flex gap-2" aria-label="Navigation principale">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              [
                'inline-flex min-h-11 items-center rounded-lg border px-4 py-2 text-white no-underline',
                isActive
                  ? 'border-white bg-primaire-fonce font-semibold'
                  : 'border-transparent hover:border-white',
              ].join(' ')
            }
          >
            État du système
          </NavLink>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-8">
        <Outlet />
      </main>

      <footer className="border-t border-bordure px-4 py-4 text-sm text-texte-attenue sm:px-8">
        <p>Lot 0 — socle technique. Application interne, interface en français.</p>
      </footer>
    </div>
  )
}
