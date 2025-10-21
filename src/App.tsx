import type { ReactElement } from 'react'
import { AppProviders } from './providers/AppProviders'
import { HomePage } from './pages/Home'

const App = (): ReactElement => {
  return (
    <AppProviders>
      <HomePage />
    </AppProviders>
  )
}

export default App
