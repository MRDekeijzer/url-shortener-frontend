import type { ReactElement, ReactNode } from 'react'
import { AuthProvider } from './AuthProvider'
import { HealthProvider } from './HealthProvider'

interface AppProvidersProps {
  children: ReactNode
}

const AppProviders = ({ children }: AppProvidersProps): ReactElement => {
  return (
    <AuthProvider>
      <HealthProvider>{children}</HealthProvider>
    </AuthProvider>
  )
}

export { AppProviders }
