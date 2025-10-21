import type { ReactElement, ReactNode } from 'react'
import { HealthProvider } from './HealthProvider'

interface AppProvidersProps {
  children: ReactNode
}

const AppProviders = ({ children }: AppProvidersProps): ReactElement => {
  return <HealthProvider>{children}</HealthProvider>
}

export { AppProviders }
