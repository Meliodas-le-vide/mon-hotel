import { createBrowserRouter } from 'react-router'
import type { RouteObject } from 'react-router'

import { AppLayout } from '../../components/layout/AppLayout'
import { HealthPage } from '../../features/system/HealthPage'
import { NotFoundPage } from '../../features/system/NotFoundPage'

/**
 * Table de routage du SPA (cahier des charges §14.4).
 *
 * Un seul écran existe au lot 0 : l'état du système. Les routes métier seront
 * ajoutées lot par lot, avec les contrôles d'accès côté backend.
 */
export const routes: RouteObject[] = [
  {
    path: '/',
    Component: AppLayout,
    children: [
      { index: true, Component: HealthPage },
      { path: '*', Component: NotFoundPage },
    ],
  },
]

export const appRouter = createBrowserRouter(routes)
