import React from 'react'
import ReactDOM from 'react-dom/client'
import { Toaster } from 'sonner'
import App from './App.jsx'
import { TradeProvider } from './context/TradeContext.jsx'
import { ErrorBoundary } from './components/ErrorBoundary.jsx'
import './index.css'

function showLoadError(err) {
  const root = document.getElementById('root')
  if (root) {
    root.innerHTML = `<div style="padding:2rem;color:#fafafa;font-family:system-ui;max-width:600px">
      <h2 style="color:#ef4444;margin-bottom:1rem">Failed to load</h2>
      <pre style="background:#27272a;padding:1rem;border-radius:8px;overflow:auto;font-size:13px">${String(err?.message || err)}</pre>
      <button onclick="location.reload()" style="margin-top:1rem;padding:0.5rem 1rem;background:#10b981;color:white;border:none;border-radius:6px;cursor:pointer">Reload</button>
    </div>`
  }
}

try {
  const root = document.getElementById('root')
  if (!root) throw new Error('Root element not found')
  ReactDOM.createRoot(root).render(
    <ErrorBoundary>
      <TradeProvider>
        <App />
        <Toaster
            position="top-right"
            theme="dark"
            toastOptions={{
              style: { background: '#18181b', border: '1px solid rgba(255,255,255,0.08)', color: '#fafafa' },
              success: { style: { borderColor: 'rgba(16,185,129,0.4)' } },
              error: { style: { borderColor: 'rgba(244,63,94,0.4)' } },
            }}
          />
      </TradeProvider>
    </ErrorBoundary>,
  )
} catch (err) {
  showLoadError(err)
}

window.addEventListener('error', (e) => {
  if (!document.getElementById('root')?.innerHTML?.includes('Failed to load')) {
    showLoadError(e.error || e.message)
  }
})
