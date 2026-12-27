import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

import {
  changeOwnPassword,
  fetchMe,
  login as loginApi,
  logout as logoutApi,
  updateOwnProfile,
} from '../../services/api/auth'
import type { AuthUser, ChangePasswordPayload, ProfilePayload } from '../../services/api/auth'
import { AuthContext } from './authContext'
import type { AuthContextValue } from './authContext'

/**
 * Session de l'utilisateur connecté (Sanctum par cookie) : chargement initial
 * via `/api/me`, connexion, déconnexion et changement de mot de passe.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshKey, setRefreshKey] = useState(0)

  const refresh = useCallback(() => {
    setRefreshKey((value) => value + 1)
  }, [])

  useEffect(() => {
    let active = true

    fetchMe()
      .then((utilisateur) => {
        if (active) {
          setUser(utilisateur)
        }
      })
      .catch(() => {
        // Non connecté (401) ou API indisponible : l'écran de connexion reprend la main.
        if (active) {
          setUser(null)
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [refreshKey])

  const login = useCallback(async (username: string, password: string) => {
    setUser(await loginApi(username, password))
  }, [])

  const logout = useCallback(async () => {
    try {
      await logoutApi()
    } catch {
      // Session déjà fermée : on nettoie malgré tout l'état local.
    }
    setUser(null)
  }, [])

  const changePassword = useCallback(async (payload: ChangePasswordPayload) => {
    await changeOwnPassword(payload)
    setUser(await fetchMe())
  }, [])

  const updateProfile = useCallback(async (payload: ProfilePayload) => {
    setUser(await updateOwnProfile(payload))
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      login,
      logout,
      refresh,
      changePassword,
      updateProfile,
      can: (permission: string) => user?.permissions.includes(permission) ?? false,
      isAdmin: user?.roles.some((role) => role.code === 'admin') ?? false,
    }),
    [user, loading, login, logout, refresh, changePassword, updateProfile],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
