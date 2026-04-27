import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { ensureLeafletDefaultIcon } from './lib/leafletIconFix'
import './index.css'
import 'leaflet/dist/leaflet.css'

ensureLeafletDefaultIcon()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
