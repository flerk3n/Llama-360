import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import Landing from './pages/Landing'

// Firebase only loads with the app itself, never on the landing page.
const Workspace = lazy(() => import('./pages/Workspace'))

export default function App() {
  return (
    <Suspense fallback={<div className="screen-wait" role="status">Opening the studio…</div>}>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Workspace view="login" />} />
        <Route path="/studio" element={<Workspace view="studio" />} />
        <Route path="/welcome" element={<Navigate to="/studio" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}
