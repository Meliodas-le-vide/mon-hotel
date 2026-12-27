import { RouterProvider } from 'react-router'

import { ToastProvider } from '../components/ui/ToastProvider'
import { AuthProvider } from '../features/auth/AuthProvider'
import { ThemeProvider } from '../features/theme/ThemeProvider'
import { appRouter } from './router'

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <RouterProvider router={appRouter} />
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
