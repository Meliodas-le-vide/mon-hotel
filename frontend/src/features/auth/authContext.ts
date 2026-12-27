import { createContext, useContext } from 'react'

import type { AuthUser, ChangePasswordPayload, ProfilePayload } from '../../services/api/auth'

export type AuthContextValue = {
  user: AuthUser | null
  loading: boolean
  login: (username: string, password: string) => Promise<void>
  logout: () => Promise<void>
  refresh: () => void
  changePassword: (payload: ChangePasswordPayload) => Promise<void>
  updateProfile: (payload: ProfilePayload) => Promise<void>
  can: (permission: string) => boolean
  isAdmin: boolean
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)

  if (context === null) {
    throw new Error('useAuth doit être utilisé dans un AuthProvider.')
  }

  return context
}
