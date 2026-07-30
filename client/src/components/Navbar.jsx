/**
 * components/Navbar.jsx
 *
 * Top navigation bar. Shows:
 *   - When logged OUT → Login + Sign Up buttons
 *   - When logged IN  → User avatar/name, "My Listings" link, logout button
 *
 * Uses useAuth() to read the current user and profile state.
 */

import { Link, useNavigate } from 'react-router-dom'
import { ShoppingBag, User, LogOut, PlusCircle, Loader2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useState } from 'react'
import toast from 'react-hot-toast'

export default function Navbar() {
  const { user, profile, loading, signOut } = useAuth()
  const navigate = useNavigate()
  const [signingOut, setSigningOut] = useState(false)

  async function handleSignOut() {
    setSigningOut(true)
    await signOut()
    setSigningOut(false)
    toast.success('Signed out successfully')
    navigate('/login')
  }

  // Display name: prefer profile.name, fallback to email prefix
  const displayName = profile?.name || user?.email?.split('@')[0] || 'You'

  return (
    <nav className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-md border-b border-slate-700/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="bg-indigo-600 p-2 rounded-lg group-hover:bg-indigo-500 transition-colors">
              <ShoppingBag size={18} className="text-white" />
            </div>
            <span className="font-bold text-lg text-white tracking-tight">
              Student<span className="text-indigo-400">Aid</span>
            </span>
          </Link>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {/* Show skeleton while auth state is loading */}
            {loading && (
              <div className="flex items-center gap-2 text-slate-500">
                <Loader2 size={16} className="animate-spin" />
              </div>
            )}

            {/* Logged OUT state */}
            {!loading && !user && (
              <>
                <Link
                  to="/login"
                  className="text-slate-400 hover:text-white text-sm font-medium transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
                >
                  Sign Up
                </Link>
              </>
            )}

            {/* Logged IN state */}
            {!loading && user && (
              <>
                {/* Sell button */}
                <Link
                  to="/listings/new"
                  className="hidden sm:flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-3 py-2 rounded-lg transition-colors"
                >
                  <PlusCircle size={15} />
                  Sell
                </Link>

                {/* Profile link */}
                <Link
                  to={`/profile/${user.id}`}
                  className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 px-3 py-1.5 rounded-lg transition-colors group"
                >
                  {profile?.avatar_url ? (
                    <img
                      src={profile.avatar_url}
                      alt={displayName}
                      className="w-6 h-6 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-6 h-6 bg-indigo-600/30 rounded-full flex items-center justify-center">
                      <User size={12} className="text-indigo-400" />
                    </div>
                  )}
                  <span className="text-sm text-slate-300 group-hover:text-white transition-colors max-w-[100px] truncate">
                    {displayName}
                  </span>
                </Link>

                {/* Logout */}
                <button
                  onClick={handleSignOut}
                  disabled={signingOut}
                  className="p-2 text-slate-500 hover:text-red-400 transition-colors disabled:opacity-50"
                  aria-label="Sign out"
                  title="Sign out"
                >
                  {signingOut
                    ? <Loader2 size={16} className="animate-spin" />
                    : <LogOut size={16} />
                  }
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
