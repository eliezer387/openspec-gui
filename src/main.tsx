import { StrictMode } from 'react'
import { ViteReactSSG } from 'vite-react-ssg/single-page'
import App from './App'
import { ThemeProvider } from './state/theme'
import { RepoProvider } from './state/repoContext'
import { I18nProvider } from './i18n'
import './index.css'

export const createRoot = ViteReactSSG(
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
