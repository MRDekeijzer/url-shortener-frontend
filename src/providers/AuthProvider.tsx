import { createContext, type ReactElement, type ReactNode, useContext } from 'react'
import { useAuth, type UseAuthValue } from '@/hooks/useAuth'

const AuthContext = createContext<UseAuthValue | null>(null)

interface AuthProviderProps {
  children: ReactNode
}

const AuthProvider = ({ children }: AuthProviderProps): ReactElement => {
  const value = useAuth()
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

const useAuthContext = (): UseAuthValue => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuthContext must be used within an AuthProvider')
  }
  return context
}

export { AuthProvider }
/* eslint-disable-next-line react-refresh/only-export-components */
export { useAuthContext }
