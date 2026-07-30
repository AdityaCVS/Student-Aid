/**
 * components/ProtectedRoute.jsx
 *
 * A wrapper that guards routes requiring authentication.
 *
 * BEHAVIOUR:
 *   - While auth is loading (initial session check) → show a full-screen spinner
 *   - If no user session → redirect to /login (preserving the intended URL)
 *   - If user is authenticated → render the wrapped children
 *
 * USAGE in App.jsx:
 *   <Route path="/" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
 *
 * NOTE: The "intended URL" is saved in router state so LoginPage can redirect
 * back after a successful login (a nice UX touch).
 */

import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { ShoppingBag } from 'lucide-react'

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  // 1. Show a branded loading spinner while the initial session check runs.
  //    Without this, there's a flash where the user is briefly redirected to
  //    /login even if they have a valid stored session.
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center gap-4">
        <div className="bg-indigo-600/20 p-4 rounded-2xl">
          <ShoppingBag size={36} className="text-indigo-400 animate-pulse" />
        </div>
        <p className="text-slate-400 text-sm animate-pulse">Loading Student Aid…</p>
      </div>
    )
  }

  // 2. Not logged in → redirect to /login, saving the current path so we can
  //    redirect back after a successful sign-in.
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // 3. Authenticated → render the actual page
  return children
}
