/**
 * context/AuthContext.jsx
 *
 * Holds the live Supabase auth session and the user's profile row.
 *
 * AUTH METHOD: Password-based (email + password)
 *   signUp(email, password)  → supabase.auth.signUp()
 *   signIn(email, password)  → supabase.auth.signInWithPassword()
 *   signOut()                → supabase.auth.signOut()
 *
 * STATE:
 *   user     — Supabase auth user object or null
 *   profile  — Row from public.profiles or null
 *   session  — Full Supabase session (contains access_token for API calls)
 *   loading  — true during the initial session check on page load
 */

import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { supabase } from '../lib/supabaseClient'
import api from '../lib/axiosInstance'

// ── Context shape ─────────────────────────────────────────────────────────
const AuthContext = createContext({
  user: null,
  profile: null,
  session: null,
  loading: true,
  signUp: async () => {},
  signIn: async () => {},
  signOut: async () => {},
  refreshProfile: async () => {},
})

// ── Provider ──────────────────────────────────────────────────────────────
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  /**
   * Fetches the profile row from public.profiles.
   * Called after every sign-in and when a stored session is restored.
   */
  const fetchProfile = useCallback(async (userId) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()

    if (!error && data) {
      setProfile(data)
    } else {
      console.warn('Profile fetch failed:', error?.message)
      setProfile(null)
    }
  }, [])

  // ── Session bootstrapping ────────────────────────────────────────────────
  useEffect(() => {
    // 1. Check for an existing session in localStorage on mount.
    //    This restores the logged-in state after a page refresh.
    supabase.auth.getSession().then(async ({ data: { session: existing } }) => {
      setSession(existing)
      setUser(existing?.user ?? null)
      if (existing?.user) {
        await fetchProfile(existing.user.id)
      }
      setLoading(false)
    })

    // 2. Subscribe to auth state changes (sign-in, sign-out, token refresh).
    //    Fires whenever the session changes.
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, newSession) => {
      setSession(newSession)
      setUser(newSession?.user ?? null)

      if (newSession?.user) {
        await fetchProfile(newSession.user.id)
      } else {
        setProfile(null)
      }

      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [fetchProfile])

  // ── Sync access token into Axios default headers ───────────────────────
  useEffect(() => {
    if (session?.access_token) {
      api.defaults.headers.common['Authorization'] = `Bearer ${session.access_token}`
    } else {
      delete api.defaults.headers.common['Authorization']
    }
  }, [session])

  // ── Auth Methods ──────────────────────────────────────────────────────────

  /**
   * Registers a new user with email + password.
   * On success (and with "Confirm email" OFF in Supabase), the session is
   * created immediately and onAuthStateChange fires → profile is fetched.
   *
   * @param {string} email
   * @param {string} password
   */
  async function signUp(email, password) {
    const { data, error } = await supabase.auth.signUp({
      email: email.toLowerCase().trim(),
      password,
    })

    if (error) {
      return { success: false, error: error.message }
    }

    // If email confirmation is ON in Supabase, data.session will be null
    // and the user must click the link in their email first.
    // With confirmation OFF, data.session is populated immediately.
    return { success: true, user: data.user, session: data.session }
  }

  /**
   * Signs in an existing user with email + password.
   * On success, onAuthStateChange fires with SIGNED_IN event.
   *
   * @param {string} email
   * @param {string} password
   */
  async function signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.toLowerCase().trim(),
      password,
    })

    if (error) {
      return { success: false, error: error.message }
    }

    return { success: true, user: data.user }
  }

  /**
   * Signs out the current user and clears all local state.
   */
  async function signOut() {
    await supabase.auth.signOut()
    setUser(null)
    setProfile(null)
    setSession(null)
  }

  /**
   * Re-fetches the profile from DB.
   * Call this after the user updates their name or avatar.
   */
  async function refreshProfile() {
    if (user?.id) {
      await fetchProfile(user.id)
    }
  }

  return (
    <AuthContext.Provider
      value={{ user, profile, session, loading, signUp, signIn, signOut, refreshProfile }}
    >
      {children}
    </AuthContext.Provider>
  )
}

/**
 * useAuth — convenience hook to consume AuthContext.
 * @throws if used outside <AuthProvider>
 */
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside <AuthProvider>')
  }
  return context
}
