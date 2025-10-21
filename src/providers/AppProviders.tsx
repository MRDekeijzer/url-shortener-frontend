import type { ReactNode } from 'react'
import { HealthProvider } from './HealthProvider'

interface AppProvidersProps {
  children: ReactNode
}

const AppProviders = ({ children }: AppProvidersProps): JSX.Element => {
  return <HealthProvider>{children}</HealthProvider>
}

export { AppProviders }

