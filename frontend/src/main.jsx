import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './estilos/tema.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Pantalla de carga (está en index.html): se queda al menos 1,2 segundos
// para que se vea el logo, y luego se desvanece y se quita.
const carga = document.getElementById('carga');
if (carga) {
  const espera = Math.max(0, 1200 - performance.now());
  setTimeout(() => {
    const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    carga.classList.add('saliendo');
    setTimeout(() => carga.remove(), sinMovimiento ? 0 : 400);
  }, espera);
}

// PWA: registra el service worker solo en la versión publicada,
// para que en desarrollo siempre veas los cambios al instante.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}
