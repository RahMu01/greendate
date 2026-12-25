import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// PWA auto-update: check for a new service worker on load, whenever the app
// returns to the foreground, and hourly. When a new worker takes control of
// an already-controlled page, reload once so the newest build (new hashed
// assets) is what actually runs — phones must never sit on a stale build.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  const hadController = Boolean(navigator.serviceWorker.controller)
  let reloading = false
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloading) return
    reloading = true
    window.location.reload()
  })
  window.addEventListener('load', () => {
    void navigator.serviceWorker
      .register('/sw.js')
      .then((registration) => {
        const check = () => void registration.update().catch(() => undefined)
        check()
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') check()
        })
        window.setInterval(check, 60 * 60 * 1000)
      })
      .catch(() => undefined)
  })
}
