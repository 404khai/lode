import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// /docs and /docs/<page> render the documentation; everything else is the homepage.
const Docs = lazy(() => import('./docs/DocsPage').then((m) => ({ default: m.Docs })))
const isDocs = /^\/docs(\/|$)/.test(location.pathname)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isDocs ? (
      <Suspense fallback={null}>
        <Docs />
      </Suspense>
    ) : (
      <App />
    )}
  </StrictMode>,
)
