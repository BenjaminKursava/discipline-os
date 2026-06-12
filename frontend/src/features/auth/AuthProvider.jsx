import { createContext, useContext, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { tokenStore } from '@/lib/api'
import { authApi } from './api'

const AuthContext = createContext(null)

/**
 * Holds the authenticated user. The user is fetched from /auth/me whenever
 * a token is present; login/register store the token and prime the cache.
 */
export function AuthProvider({ children }) {
  const queryClient = useQueryClient()
  const [hasToken, setHasToken] = useState(() => !!tokenStore.get())

  const {
    data: user,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: authApi.me,
    enabled: hasToken,
    retry: false,
    staleTime: 5 * 60 * 1000,
  })

  /** Persist token + user after a successful login/register. */
  const setSession = ({ token, user: nextUser }) => {
    tokenStore.set(token)
    setHasToken(true)
    queryClient.setQueryData(['auth', 'me'], nextUser)
  }

  const login = async (credentials) => {
    const data = await authApi.login(credentials)
    setSession(data)
    return data.user
  }

  const register = async (payload) => {
    const data = await authApi.register(payload)
    setSession(data)
    return data.user
  }

  const logout = async () => {
    try {
      await authApi.logout()
    } catch {
      // ignore network errors on logout — clear locally regardless
    }
    tokenStore.clear()
    setHasToken(false)
    queryClient.clear()
  }

  const value = {
    user: user ?? null,
    isAuthenticated: !!user,
    // While a token exists but the user hasn't resolved yet, we're loading.
    isLoading: hasToken && isLoading,
    isError,
    login,
    register,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>')
  return ctx
}
