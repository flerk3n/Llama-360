import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'

// Vite only exposes variables prefixed with VITE_
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

/** Without keys the app still runs; Google sign-in is simply switched off. */
const isAuthConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId)

const auth = isAuthConfigured ? getAuth(initializeApp(firebaseConfig)) : null
const provider = new GoogleAuthProvider()
provider.addScope('profile')
provider.addScope('email')
provider.setCustomParameters({ prompt: 'select_account' })

export { auth, provider, isAuthConfigured }
