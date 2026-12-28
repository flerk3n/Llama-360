import { useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { auth, isAuthConfigured } from '../auth/firebaseConfig'
import Login from './Login'
import Studio from './Studio'

const GUEST_KEY = 'llama360.guest'

/**
 * Who gets what:
 *   signed in            the Flask API
 *   no Firebase keys     the Flask API (you are running it locally)
 *   guest                simulated results, no server involved
 */
export default function Workspace({ view }) {
  const { search } = useLocation()
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(!isAuthConfigured)
  const [guest, setGuest] = useState(() => sessionStorage.getItem(GUEST_KEY) === '1')

  useEffect(() => {
    if (!isAuthConfigured) return undefined
    return onAuthStateChanged(
      auth,
      (next) => { setUser(next); setReady(true) },
      () => setReady(true),
    )
  }, [])

  const enterAsGuest = () => {
    sessionStorage.setItem(GUEST_KEY, '1')
    setGuest(true)
  }
  const leave = async () => {
    sessionStorage.removeItem(GUEST_KEY)
    setGuest(false)
    if (user) await signOut(auth)
  }

  if (!ready) return <div className="screen-wait" role="status">Checking your session…</div>

  const allowed = user || guest || !isAuthConfigured
  if (view === 'login') {
    if (user || guest) return <Navigate to={`/studio${search}`} replace />
    return <Login onGuest={enterAsGuest} />
  }
  if (!allowed) return <Navigate to={`/login${search}`} replace />
  return <Studio user={user} simulated={isAuthConfigured && !user} onLeave={user || guest ? leave : null} />
}
