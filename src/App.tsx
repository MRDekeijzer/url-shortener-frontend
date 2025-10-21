import { AppProviders } from './providers/AppProviders'
import { HomePage } from './pages/Home'

const App = (): JSX.Element => {
  return (
    <AppProviders>
      <HomePage />
    </AppProviders>
  )
}

export default App
