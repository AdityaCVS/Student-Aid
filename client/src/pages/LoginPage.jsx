/**
 * pages/LoginPage.jsx
 *
 * Password-based login: email + password → supabase.auth.signInWithPassword()
 *
 * On success → redirects to the page the user originally tried to visit,
 * or to "/" if they came directly to /login.
 */

import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  ShoppingBag, Mail, Lock, Eye, EyeOff, ArrowRight, Loader2,
} from 'lucide-react'
import toast from 'react-hot-toast'

// Basic email format check
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function LoginPage() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  // After login, return to wherever the user came from (or home)
  const redirectTo = location.state?.from?.pathname || '/'

  // ── Local state ────────────────────────────────────────────────────────
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  // ── Validation ─────────────────────────────────────────────────────────
  function validate() {
    const e = {}
    if (!EMAIL_REGEX.test(email.trim())) {
      e.email = 'Please enter a valid email address.'
    }
    if (!password) {
      e.password = 'Please enter your password.'
    }
    return e
  }

  // ── Submit ─────────────────────────────────────────────────────────────
  async function handleSubmit(e) {
    e.preventDefault()
    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setErrors({})
    setLoading(true)

    const result = await signIn(email.trim(), password)

    setLoading(false)

    if (!result.success) {
      // Supabase returns "Invalid login credentials" for wrong email/password
      setErrors({ form: result.error })
      return
    }

    toast.success('Welcome back! 👋')
    navigate(redirectTo, { replace: true })
  }

  // ── Render ──────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-slate-900 flex">

      {/* ── Left panel: branding ──────────────────────────────────────── */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-900 relative overflow-hidden flex-col justify-between p-12">
        {/* Decorative blobs */}
        <div className="absolute top-1/4 -left-20 w-72 h-72 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/3 right-0 w-56 h-56 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />

        {/* Logo */}
        <div className="flex items-center gap-3 relative z-10">
          <div className="bg-indigo-600 p-2.5 rounded-xl">
            <ShoppingBag size={22} className="text-white" />
          </div>
          <span className="font-bold text-xl text-white">
            Student<span className="text-indigo-400">Aid</span>
          </span>
        </div>

        {/* Tagline */}
        <div className="relative z-10">
          <h2 className="text-4xl font-bold text-white leading-tight mb-4">
            The platform<br />built for Student Aid.
          </h2>
          <p className="text-slate-400 text-lg leading-relaxed">
            Buy and sell textbooks, cycles, electronics and more — exclusively with verified students from your college.
          </p>
          <ul className="mt-8 space-y-3">
            {[
              '🎓 College community only',
              '⭐ Trusted ratings system',
              '💬 Real-time buyer-seller chat',
            ].map((item) => (
              <li key={item} className="text-slate-300 text-sm">{item}</li>
            ))}
          </ul>
        </div>

        <p className="text-slate-600 text-xs relative z-10">© 2025 StudentAid</p>
      </div>

      {/* ── Right panel: form ────────────────────────────────────────────── */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">

          {/* Mobile logo */}
          <div className="flex lg:hidden items-center gap-2 mb-8">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <ShoppingBag size={18} className="text-white" />
            </div>
            <span className="font-bold text-white">
              Student<span className="text-indigo-400">Aid</span>
            </span>
          </div>

          <h1 className="text-3xl font-bold text-white mb-2">Welcome back</h1>
          <p className="text-slate-400 mb-8">Sign in to your account to continue.</p>

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>

            {/* Form-level error (wrong credentials, etc.) */}
            {errors.form && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">
                <p className="text-sm text-red-400">{errors.form}</p>
              </div>
            )}

            {/* Email */}
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-slate-300 mb-2">
                Email address
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setErrors({}) }}
                  placeholder="you@example.com"
                  autoComplete="email"
                  autoFocus
                  className={`w-full bg-slate-800 text-white placeholder-slate-500 border rounded-xl pl-10 pr-4 py-3 text-sm outline-none focus:ring-2 transition-all ${
                    errors.email
                      ? 'border-red-500 focus:ring-red-500/20'
                      : 'border-slate-700 focus:ring-indigo-500/30 focus:border-indigo-500'
                  }`}
                />
              </div>
              {errors.email && <p className="mt-1.5 text-xs text-red-400">{errors.email}</p>}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="login-password" className="block text-sm font-medium text-slate-300 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setErrors({}) }}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className={`w-full bg-slate-800 text-white placeholder-slate-500 border rounded-xl pl-10 pr-11 py-3 text-sm outline-none focus:ring-2 transition-all ${
                    errors.password
                      ? 'border-red-500 focus:ring-red-500/20'
                      : 'border-slate-700 focus:ring-indigo-500/30 focus:border-indigo-500'
                  }`}
                />
                {/* Show/hide toggle */}
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="mt-1.5 text-xs text-red-400">{errors.password}</p>}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-semibold py-3 rounded-xl transition-all duration-200 text-sm mt-2"
            >
              {loading
                ? <Loader2 size={16} className="animate-spin" />
                : <><span>Sign in</span><ArrowRight size={16} /></>
              }
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Don't have an account?{' '}
            <Link to="/signup" className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
