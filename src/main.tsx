import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { ThemeProvider } from './state/theme'
import { RepoProvider } from './state/repoContext'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <RepoProvider>
        <App />
      </RepoProvider>
    </ThemeProvider>
  </StrictMode>,
)