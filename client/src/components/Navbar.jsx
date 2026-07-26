/**
 * Navbar.jsx
 *
 * Top navigation bar. Shows the app logo and navigation links.
 * Will show user avatar + logout in Step 2 once auth is wired up.
 *
 * STUB: Static shell for now.
 */

import { Link } from 'react-router-dom'
import { ShoppingBag } from 'lucide-react'

export default function Navbar() {
  return (
    <nav className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-md border-b border-slate-700/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="bg-indigo-600 p-2 rounded-lg group-hover:bg-indigo-500 transition-colors">
              <ShoppingBag size={20} className="text-white" />
            </div>
            <span className="font-bold text-lg text-white tracking-tight">
              Campus<span className="text-indigo-400">Market</span>
            </span>
          </Link>

          {/* Nav links — auth links will be added in Step 2 */}
          <div className="flex items-center gap-4">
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
          </div>
        </div>
      </div>
    </nav>
  )
}
