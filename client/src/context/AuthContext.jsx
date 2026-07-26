/**
 * AuthContext.jsx
 *
 * React Context that holds the authenticated user state and exposes
 * auth helpers (login, logout, signup) to the entire component tree.
 *
 * This is a STUB — full implementation happens in Step 2 (Auth).
 * For now it just creates the context shape so imports don't break.
 */

import { createContext, useContext, useState } from 'react'

// Create the context with a default shape
const AuthContext = createContext({
  user: null,
  loading: true,
  signIn: async () => {},
  signOut: async () => {},
  signUp: async () => {},
})

/**
 * AuthProvider — wrap your app with this to give all children access
 * to the auth state. Will be fully implemented in Step 2.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(false)

  // Placeholder functions — real logic comes in Step 2
  const signIn = async () => {}
  const signOut = async () => {}
  const signUp = async () => {}

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signOut, signUp }}>
      {children}
    </AuthContext.Provider>
  )
}

/**
 * useAuth — convenience hook to consume the AuthContext.
 * Usage: const { user, signIn } = useAuth()
 */
export function useAuth() {
  return useContext(AuthContext)
}
