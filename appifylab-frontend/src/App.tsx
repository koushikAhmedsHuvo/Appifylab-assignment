import { AppProviders } from './app/providers'
import { AppRoutes } from './app/routes'
import { Toaster } from 'react-hot-toast'

function App() {
  return (
    <AppProviders>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
        }}
      />
      <AppRoutes />
    </AppProviders>
  )
}

export default App
