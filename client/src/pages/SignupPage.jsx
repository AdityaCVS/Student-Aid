/**
 * pages/SignupPage.jsx
 *
 * Password-based signup: email + password + confirm password
 * → supabase.auth.signUp()
 *
 * On success (with "Confirm email" OFF in Supabase), the user is immediately
 * signed in and redirected to home. The DB trigger auto-creates their profile.
 *
 * Client-side validation:
 *   - Valid email format
 *   - Password minimum 6 characters
 *   - Confirm password must match password
 */

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  ShoppingBag, Mail, Lock, Eye, EyeOff, ArrowRight, Loader2, CheckCircle2,
} from 'lucide-react'
import toast from 'react-hot-toast'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MIN_PASSWORD_LENGTH = 6

export default function SignupPage() {
  const { signUp } = useAuth()
  const navigate = useNavigate()

  // ── Local state ────────────────────────────────────────────────────────
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  // ── Validation ─────────────────────────────────────────────────────────
  function validate() {
    const e = {}

    if (!EMAIL_REGEX.test(email.trim())) {
      e.email = 'Please enter a valid email address.'
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      e.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`
    }
    if (confirmPassword !== password) {
      e.confirmPassword = 'Passwords do not match.'
    }

    return e
  }

  // ── Password strength indicator (simple) ──────────────────────────────
  function getPasswordStrength() {
    if (!password) return null
    if (password.length < 6) return { label: 'Too short', color: 'bg-red-500', width: 'w-1/4' }
    if (password.length < 8) return { label: 'Weak', color: 'bg-orange-500', width: 'w-2/4' }
    if (password.length < 12 || !/[0-9]/.test(password)) return { label: 'Good', color: 'bg-yellow-500', width: 'w-3/4' }
    return { label: 'Strong', color: 'bg-green-500', width: 'w-full' }
  }

  const strength = getPasswordStrength()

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

    const result = await signUp(email.trim(), password)

    setLoading(false)

    if (!result.success) {
      // Common: "User already registered" if email already has an account
      setErrors({ form: result.error })
      return
    }

    // If Supabase "Confirm email" is OFF → session is created immediately,
    // onAuthStateChange fires, profile is fetched, user lands on home.
    // If "Confirm email" is ON → result.session is null; show a message.
    if (!result.session) {
      toast.success('Account created! Check your email to confirm before logging in.')
      navigate('/login', { replace: true })
      return
    }

    toast.success('Account created! Welcome to StudentAid 🎉')
    navigate('/', { replace: true })
  }

  // ── Render ──────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-slate-900 flex">

      {/* ── Left panel: branding ──────────────────────────────────────── */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-900 relative overflow-hidden flex-col justify-between p-12">
        <div className="absolute top-1/4 -left-20 w-72 h-72 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/3 right-0 w-56 h-56 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center gap-3 relative z-10">
          <div className="bg-indigo-600 p-2.5 rounded-xl">
            <ShoppingBag size={22} className="text-white" />
          </div>
          <span className="font-bold text-xl text-white">
            Student<span className="text-indigo-400">Aid</span>
          </span>
        </div>

        <div className="relative z-10">
          <h2 className="text-4xl font-bold text-white leading-tight mb-4">
            Join Student<br />Aid today.
          </h2>
          <p className="text-slate-400 text-lg leading-relaxed">
            No OTP needed. Just your email and a password.
          </p>
          <ul className="mt-8 space-y-3">
            {[
              { text: 'List items in under 2 minutes' },
              { text: 'Connect with other students today' },
              { text: 'Build your trust score over time' },
            ].map((item) => (
              <li key={item.text} className="flex items-center gap-3 text-slate-300 text-sm">
                <CheckCircle2 size={16} className="text-indigo-400 shrink-0" />
                {item.text}
              </li>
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

          <h1 className="text-3xl font-bold text-white mb-2">Create your account</h1>
          <p className="text-slate-400 mb-8">Sign up with your email and choose a password.</p>

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>

            {/* Form-level error */}
            {errors.form && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">
                <p className="text-sm text-red-400">{errors.form}</p>
              </div>
            )}

            {/* Email */}
            <div>
              <label htmlFor="signup-email" className="block text-sm font-medium text-slate-300 mb-2">
                Email address
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  id="signup-email"
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setErrors((p) => ({ ...p, email: '', form: '' })) }}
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
              <label htmlFor="signup-password" className="block text-sm font-medium text-slate-300 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setErrors((p) => ({ ...p, password: '' })) }}
                  placeholder="Min. 6 characters"
                  autoComplete="new-password"
                  className={`w-full bg-slate-800 text-white placeholder-slate-500 border rounded-xl pl-10 pr-11 py-3 text-sm outline-none focus:ring-2 transition-all ${
                    errors.password
                      ? 'border-red-500 focus:ring-red-500/20'
                      : 'border-slate-700 focus:ring-indigo-500/30 focus:border-indigo-500'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              {/* Password strength bar */}
              {strength && (
                <div className="mt-2">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-xs text-slate-500">Strength</p>
                    <p className={`text-xs font-medium ${
                      strength.label === 'Strong' ? 'text-green-400'
                      : strength.label === 'Good' ? 'text-yellow-400'
                      : strength.label === 'Weak' ? 'text-orange-400'
                      : 'text-red-400'
                    }`}>{strength.label}</p>
                  </div>
                  <div className="h-1 bg-slate-700 rounded-full overflow-hidden">
                    <div className={`h-full ${strength.color} ${strength.width} transition-all duration-300`} />
                  </div>
                </div>
              )}
              {errors.password && <p className="mt-1.5 text-xs text-red-400">{errors.password}</p>}
            </div>

            {/* Confirm password */}
            <div>
              <label htmlFor="signup-confirm" className="block text-sm font-medium text-slate-300 mb-2">
                Confirm password
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  id="signup-confirm"
                  type={showConfirm ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => { setConfirmPassword(e.target.value); setErrors((p) => ({ ...p, confirmPassword: '' })) }}
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                  className={`w-full bg-slate-800 text-white placeholder-slate-500 border rounded-xl pl-10 pr-11 py-3 text-sm outline-none focus:ring-2 transition-all ${
                    errors.confirmPassword
                      ? 'border-red-500 focus:ring-red-500/20'
                      : confirmPassword && confirmPassword === password
                        ? 'border-green-500/50 focus:ring-green-500/20'
                        : 'border-slate-700 focus:ring-indigo-500/30 focus:border-indigo-500'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                  aria-label={showConfirm ? 'Hide password' : 'Show password'}
                >
                  {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="mt-1.5 text-xs text-red-400">{errors.confirmPassword}</p>
              )}
              {/* Match indicator */}
              {confirmPassword && confirmPassword === password && !errors.confirmPassword && (
                <p className="mt-1.5 text-xs text-green-400 flex items-center gap-1">
                  <CheckCircle2 size={12} /> Passwords match
                </p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-semibold py-3 rounded-xl transition-all duration-200 text-sm mt-2"
            >
              {loading
                ? <Loader2 size={16} className="animate-spin" />
                : <><span>Create account</span><ArrowRight size={16} /></>
              }
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Already have an account?{' '}
            <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
