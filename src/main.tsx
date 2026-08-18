import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { ThemeProvider } from './state/theme'
import { RepoProvider } from './state/repoContext'
import { I18nProvider } from './i18n'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <I18nProvider>
        <RepoProvider>
          <App />
        </RepoProvider>
      </I18nProvider>
    </ThemeProvider>
  </StrictMode>,
)