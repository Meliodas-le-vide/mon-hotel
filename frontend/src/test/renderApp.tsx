import { render } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'

import { routes } from '../app/router'
import { AuthProvider } from '../features/auth/AuthProvider'
import { ToastProvider } from '../components/ui/ToastProvider'

/** Monte l'application complète (session, toasts, routeur mémoire) sur une route. */
export function renderApp(initialPath: string) {
  const router = createMemoryRouter(routes, { initialEntries: [initialPath] })

  return render(
    <AuthProvider>
      <ToastProvider>
        <RouterProvider router={router} />
      </ToastProvider>
    </AuthProvider>,
  )
}
