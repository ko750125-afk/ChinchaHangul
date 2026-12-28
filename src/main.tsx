import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/noto-sans-jp'
import '@fontsource-variable/noto-sans-kr'
import './styles/nobinobi-theme.css'
import { ChinchaNobinobiApp } from './nobinobi/ChinchaNobinobiApp'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ChinchaNobinobiApp />
  </StrictMode>
)
