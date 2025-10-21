import { useCallback, useMemo, useState } from 'react'
import {
  clearStoredCredentials,
  getCredentials,
  storeCredentials,
  type AuthCredentials,
} from '@/lib/auth'

interface AuthState {
  credentials: AuthCredentials | null
  isAuthenticated: boolean
  username: string
}

interface UseAuthValue extends AuthState {
  login: (username: string, password: string) => void
  logout: () => void
}

const useAuth = (): UseAuthValue => {
  const [credentials, setCredentials] = useState<AuthCredentials | null>(() => getCredentials())

  const login = useCallback((username: string, password: string) => {
    const trimmedUsername = username.trim()
    const nextCredentials: AuthCredentials = {
      username: trimmedUsername,
      password,
    }

    storeCredentials(nextCredentials)
    setCredentials(nextCredentials)
  }, [])

  const logout = useCallback(() => {
    clearStoredCredentials()
    setCredentials(null)
  }, [])

  return useMemo(
    () => ({
      credentials,
      isAuthenticated: Boolean(credentials),
      username: credentials?.username ?? '',
      login,
      logout,
    }),
    [credentials, login, logout],
  )
}

export { useAuth }
export type { UseAuthValue }
