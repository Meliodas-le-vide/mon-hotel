import { createBrowserRouter, Navigate } from 'react-router'
import type { RouteObject } from 'react-router'

import { AppLayout } from '../../components/layout/AppLayout'
import { ProfilePage } from '../../features/account/ProfilePage'
import { AuditPage } from '../../features/audit/AuditPage'
import { LoginPage } from '../../features/auth/LoginPage'
import { RequireAdmin, RequireAuth, RequirePermission } from '../../features/auth/guards'
import { ClientsPage } from '../../features/clients/ClientsPage'
import { HomePage } from '../../features/dashboard/HomePage'
import { ReservationsPage } from '../../features/reservations/ReservationsPage'
import { RolesPage } from '../../features/roles/RolesPage'
import { RoomsPage } from '../../features/rooms/RoomsPage'
import { HealthPage } from '../../features/system/HealthPage'
import { NotFoundPage } from '../../features/system/NotFoundPage'
import { UsersPage } from '../../features/users/UsersPage'

/**
 * Table de routage du SPA (décision DEC-014) : `/connexion` pour la connexion,
 * espace interne sous `/app/...`, chaque écran protégé par l'authentification
 * puis par la permission attendue (le backend reste la barrière de sécurité).
 */
export const routes: RouteObject[] = [
  { path: '/', element: <Navigate to="/app" replace /> },
  { path: '/connexion', element: <LoginPage /> },
  {
    path: '/app',
    element: (
      <RequireAuth>
        <AppLayout />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <HomePage /> },
      {
        path: 'utilisateurs',
        element: (
          <RequirePermission permission="users.manage">
            <UsersPage />
          </RequirePermission>
        ),
      },
      {
        path: 'roles',
        element: (
          <RequirePermission permission="roles.manage">
            <RolesPage />
          </RequirePermission>
        ),
      },
      {
        path: 'chambres',
        element: (
          <RequirePermission permission="rooms.view">
            <RoomsPage />
          </RequirePermission>
        ),
      },
      {
        path: 'clients',
        element: (
          <RequirePermission permission="clients.manage">
            <ClientsPage />
          </RequirePermission>
        ),
      },
      {
        path: 'reservations',
        element: (
          <RequirePermission permission="reservations.manage">
            <ReservationsPage />
          </RequirePermission>
        ),
      },
      {
        path: 'audit',
        element: (
          <RequirePermission permission="audit.view">
            <AuditPage />
          </RequirePermission>
        ),
      },
      { path: 'profil', element: <ProfilePage /> },
      { path: 'mot-de-passe', element: <Navigate to="/app/profil" replace /> },
      {
        path: 'systeme',
        element: (
          <RequireAdmin>
            <HealthPage />
          </RequireAdmin>
        ),
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
]

export const appRouter = createBrowserRouter(routes)
