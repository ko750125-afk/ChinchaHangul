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

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js').catch(() => {
      console.warn('オフライン保存を利用できません。')
    })
  })
}
