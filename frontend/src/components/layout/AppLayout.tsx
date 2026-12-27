import { useEffect, useRef, useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router'

import { APP_NAME } from '../../app/config'
import { useAuth } from '../../features/auth/authContext'
import { ThemeToggle } from '../../features/theme/ThemeToggle'
import { AppSidebar } from './AppSidebar'
import { Avatar } from '../ui/Avatar'
import { IconBase } from '../ui/IconBase'
import { IconButton } from '../ui/IconButton'

const PAGE_TITLES: Record<string, string> = {
  '/app': 'Accueil',
  '/app/chambres': 'Chambres',
  '/app/reservations': 'Réservations',
  '/app/clients': 'Clients',
  '/app/utilisateurs': 'Utilisateurs',
  '/app/roles': 'Rôles & permissions',
  '/app/audit': "Journal d'audit",
  '/app/profil': 'Mon profil',
  '/app/systeme': 'État du système',
}

/**
 * Gabarit de l'application interne (DESIGN.md §4.1) : barre latérale,
 * en-tête collant avec menu utilisateur, contenu et pied de page.
 */
export function AppLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!menuOpen) {
      return
    }

    const onClick = (event: MouseEvent) => {
      if (menuRef.current !== null && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false)
      }
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKeyDown)

    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  const roleLabel = user?.roles.map((role) => role.label).join(', ') ?? ''

  const handleLogout = async () => {
    setMenuOpen(false)
    await logout()
    navigate('/connexion', { replace: true })
  }

  return (
    <div className="flex h-screen overflow-hidden bg-fond">
      <AppSidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onCollapse={() => setCollapsed(true)}
        onCloseMobile={() => setMobileOpen(false)}
      />

      {mobileOpen && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-gray-900/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <div className="relative flex flex-1 flex-col overflow-x-hidden overflow-y-auto">
        <header className="sticky top-0 z-30 flex w-full border-b border-bordure bg-surface">
          <div className="flex flex-1 items-center justify-between gap-4 px-4 py-3 md:px-6">
            <div className="flex items-center gap-3">
              <IconButton
                icon="menu"
                label="Ouvrir le menu"
                onClick={() => setMobileOpen((value) => !value)}
                className="lg:hidden"
              />
              <IconButton
                icon="menu"
                label={collapsed ? 'Déplier le menu' : 'Replier le menu'}
                onClick={() => setCollapsed((value) => !value)}
                className="hidden lg:inline-flex"
              />
              <span className="text-base font-semibold text-titre">
                {PAGE_TITLES[location.pathname] ?? APP_NAME}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <ThemeToggle />

              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((value) => !value)}
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  className="flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-gray-50"
                >
                  <span className="hidden text-right lg:block">
                    <span className="block text-sm font-medium text-titre">{user?.name}</span>
                    <span className="block text-xs text-texte-attenue">{roleLabel}</span>
                  </span>
                  <Avatar name={user?.name ?? '?'} />
                  <IconBase name="chevron-down" size={16} className="text-texte-attenue" />
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 z-40 mt-2 w-60 rounded-xl border border-bordure bg-surface shadow-theme-lg"
                  >
                    <div className="border-b border-bordure px-4 py-3">
                      <p className="text-sm font-medium text-titre">{user?.name}</p>
                      <p className="text-xs text-texte-attenue">{user?.username}</p>
                    </div>
                    <div className="py-1">
                      <Link
                        to="/app/profil"
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-texte hover:bg-gray-50"
                      >
                        <IconBase name="user" size={16} /> Mon profil
                      </Link>
                    </div>
                    <div className="border-t border-bordure py-1">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2 px-4 py-2 text-sm text-error-600 hover:bg-error-50 dark:text-error-700"
                      >
                        <IconBase name="logout" size={16} /> Déconnexion
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1">
          <div className="mx-auto max-w-screen-2xl p-4 md:p-6 2xl:p-10">
            <Outlet />
          </div>
        </main>

        <footer className="border-t border-bordure px-4 py-4 text-xs text-texte-attenue md:px-6">
          <p>{APP_NAME} — logiciel interne de gestion.</p>
        </footer>
      </div>
    </div>
  )
}
