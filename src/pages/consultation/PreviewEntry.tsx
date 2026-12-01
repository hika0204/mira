import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import ConsultationPreview from './Preview'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ConsultationPreview />
  </StrictMode>,
)
