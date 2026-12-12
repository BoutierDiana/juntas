import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './estilos/tema.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// PWA: registra el service worker solo en la versión publicada,
// para que en desarrollo siempre veas los cambios al instante.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}
