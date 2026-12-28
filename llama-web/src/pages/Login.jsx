import { useState } from 'react'
import { Link } from 'react-router-dom'
import { signInWithPopup } from 'firebase/auth'
import { auth, isAuthConfigured, provider } from '../auth/firebaseConfig'
import Guilloche from '../components/Guilloche'
import Logo from '../components/Logo'

const REASONS = {
  'auth/popup-closed-by-user': 'The Google window was closed before you finished. Try again when you’re ready.',
  'auth/popup-blocked': 'Your browser blocked the Google window. Allow pop-ups for this site, then try again.',
  'auth/network-request-failed': 'Google couldn’t be reached. Check your connection and try again.',
}

export default function Login({ onGuest }) {
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const signIn = async () => {
    setLoading(true)
    setError('')
    try {
      await signInWithPopup(auth, provider)
    } catch (e) {
      setError(REASONS[e.code] ?? 'Google sign-in didn’t go through. Please try again.')
      setLoading(false)
    }
  }

  return (
    <main className="login" data-note="customer_360">
      <section className="login-form">
        <Link to="/" className="logo-link" aria-label="Llama 360 home"><Logo /></Link>
        <div>
          <h1>Come in, the press is warm.</h1>
          <p>Sign in to run your use cases through the Llama 360 API, or look around with simulated data.</p>
          {error && <p className="alert" role="alert">{error}</p>}
          <button type="button" className="btn btn-solid btn-wide" onClick={signIn} disabled={loading || !isAuthConfigured}>
            <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
              <path fill="#FFC107" d="M43.6 20H24v8h11.3A12 12 0 1 1 32 15l5.6-5.6A20 20 0 1 0 43.6 20z" />
              <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8A12 12 0 0 1 32 15l5.6-5.6A20 20 0 0 0 6.3 14.7z" />
              <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2A12 12 0 0 1 12.7 28l-6.5 5A20 20 0 0 0 24 44z" />
              <path fill="#1976D2" d="M43.6 20H24v8h11.3a12 12 0 0 1-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.300-.1-2.700-.4-4z" />
            </svg>
            {loading ? 'Waiting for Google…' : 'Continue with Google'}
          </button>
          <button type="button" className="btn btn-line btn-wide" onClick={onGuest}>Look around as a guest</button>
          {!isAuthConfigured && (
            <p className="hint">Google sign-in is off because this build has no Firebase keys. Add them to <code>llama-web/.env</code> to switch it on.</p>
          )}
        </div>
      </section>
      <section className="login-art" aria-hidden="true">
        <Guilloche seed="come in" density={1} className="login-rosette" />
        <span className="llama"><i className="llama-weave" /><i className="llama-ink" /></span>
      </section>
    </main>
  )
}
