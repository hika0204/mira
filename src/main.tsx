import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { useMiraStore } from './store/useMiraStore'
import { validateDemoData } from './utils/validateDemoData'

if (import.meta.env.DEV) {
  const issues = validateDemoData(useMiraStore.getState())
  if (issues.length > 0) console.error('[mira] Demo data validation failed:', issues)
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
