import { RouterProvider } from 'react-router'

import { ToastProvider } from '../components/ui/ToastProvider'
import { AuthProvider } from '../features/auth/AuthProvider'
import { appRouter } from './router'

export function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <RouterProvider router={appRouter} />
      </ToastProvider>
    </AuthProvider>
  )
}
