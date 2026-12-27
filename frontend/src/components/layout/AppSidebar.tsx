import { Link, NavLink, useNavigate } from 'react-router'

import { APP_NAME } from '../../app/config'
import { useAuth } from '../../features/auth/authContext'
import { IconBase } from '../ui/IconBase'
import { IconButton } from '../ui/IconButton'

type NavItem = {
  to: string
  label: string
  icon: string
  end?: boolean
}

type AppSidebarProps = {
  collapsed: boolean
  mobileOpen: boolean
  onCollapse: () => void
  onCloseMobile: () => void
}

/**
 * Barre latérale (DESIGN.md §4.1) : 280 px, repliable à 90 px, tiroir sous `lg`.
 * Seuls les écrans livrés et autorisés par les permissions sont affichés (DEC-014).
 */
export function AppSidebar({ collapsed, mobileOpen, onCollapse, onCloseMobile }: AppSidebarProps) {
  const { can, isAdmin, logout } = useAuth()
  const navigate = useNavigate()

  const hotelItems: NavItem[] = []

  if (can('rooms.view')) {
    hotelItems.push({ to: '/app/chambres', label: 'Chambres', icon: 'layout-grid' })
  }
  if (can('reservations.manage')) {
    hotelItems.push({ to: '/app/reservations', label: 'Réservations', icon: 'calendar' })
  }
  if (can('clients.manage')) {
    hotelItems.push({ to: '/app/clients', label: 'Clients', icon: 'users' })
  }

  const adminItems: NavItem[] = []

  if (can('users.manage')) {
    adminItems.push({ to: '/app/utilisateurs', label: 'Utilisateurs', icon: 'users' })
  }
  if (can('roles.manage')) {
    adminItems.push({ to: '/app/roles', label: 'Rôles & permissions', icon: 'shield' })
  }
  if (can('audit.view')) {
    adminItems.push({ to: '/app/audit', label: "Journal d'audit", icon: 'file-text' })
  }
  if (isAdmin) {
    adminItems.push({ to: '/app/systeme', label: 'État du système', icon: 'activity' })
  }

  const sections: { title: string; items: NavItem[] }[] = [
    { title: 'Pilotage', items: [{ to: '/app', label: 'Accueil', icon: 'home', end: true }] },
    ...(hotelItems.length > 0 ? [{ title: 'Hôtel', items: hotelItems }] : []),
    ...(adminItems.length > 0 ? [{ title: 'Administration', items: adminItems }] : []),
  ]

  const navLinkClass = (isActive: boolean): string =>
    [
      'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
      collapsed ? 'justify-center' : '',
      isActive
        ? 'bg-primaire-clair font-semibold text-brand-800'
        : 'text-gray-600 hover:bg-primaire-clair hover:text-brand-800',
    ]
      .join(' ')
      .trim()

  const handleLogout = async () => {
    await logout()
    navigate('/connexion', { replace: true })
  }

  return (
    <aside
      className={[
        'fixed top-0 left-0 z-50 flex h-screen flex-col overflow-y-hidden border-r border-bordure bg-surface px-4 transition-[transform,width] duration-300 lg:static lg:translate-x-0',
        mobileOpen ? 'translate-x-0' : '-translate-x-full',
        collapsed ? 'w-[90px]' : 'w-[280px]',
      ].join(' ')}
    >
      <div
        className={`flex items-center pt-7 pb-6 ${collapsed ? 'justify-center' : 'justify-between'}`}
      >
        <Link to="/app" className="flex items-center gap-2.5" onClick={onCloseMobile}>
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primaire text-white shadow-theme-sm">
            <IconBase name="concierge-bell" size={18} />
          </span>
          {!collapsed && <span className="text-lg font-semibold text-titre">{APP_NAME}</span>}
        </Link>
        {!collapsed && (
          <IconButton
            icon="chevron-left"
            label="Replier le menu"
            iconSize={14}
            onClick={onCollapse}
            className="hidden h-8 w-8 lg:inline-flex"
          />
        )}
      </div>

      <div className="flex flex-col gap-5 overflow-y-auto pb-4">
        {sections.map((section) => (
          <nav key={section.title} aria-label={section.title}>
            {!collapsed && (
              <h2 className="mb-2 px-2 text-[11px] font-semibold tracking-wider text-gray-500 uppercase">
                {section.title}
              </h2>
            )}
            <ul className="flex flex-col gap-1">
              {section.items.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    title={collapsed ? item.label : undefined}
                    onClick={onCloseMobile}
                    className={({ isActive }) => navLinkClass(isActive)}
                  >
                    <IconBase name={item.icon} size={20} />
                    {!collapsed && <span className="flex-1">{item.label}</span>}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="mt-auto border-t border-bordure py-4">
        <button type="button" className={navLinkClass(false)} onClick={handleLogout}>
          <IconBase name="logout" size={20} />
          {!collapsed && <span>Déconnexion</span>}
        </button>
      </div>
    </aside>
  )
}
