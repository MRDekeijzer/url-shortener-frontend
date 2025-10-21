import { createContext, type ReactElement, type ReactNode, useContext } from 'react'
import { useHealth } from '@/hooks/useHealth'

type HealthContextValue = ReturnType<typeof useHealth>

const HealthContext = createContext<HealthContextValue | null>(null)

interface HealthProviderProps {
  children: ReactNode
}

const HealthProvider = ({ children }: HealthProviderProps): ReactElement => {
  const value = useHealth()
  return <HealthContext.Provider value={value}>{children}</HealthContext.Provider>
}

const useHealthContext = (): HealthContextValue => {
  const context = useContext(HealthContext)
  if (!context) {
    throw new Error('useHealthContext must be used within a HealthProvider')
  }
  return context
}

export { HealthProvider }
/* eslint-disable-next-line react-refresh/only-export-components */
export { useHealthContext }
