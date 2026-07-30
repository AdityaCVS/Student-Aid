/**
 * routes/auth.js
 *
 * Auth routes for the Student Aid backend.
 *
 * AUTH METHOD: Password-based (supabase.auth.signUp / signInWithPassword)
 *   Signup and login happen entirely client-side via the Supabase JS library.
 *   The backend does NOT handle signup or login directly — Supabase Auth
 *   manages credentials, sessions, and JWTs.
 *
 * What the backend DOES handle:
 *   GET /api/auth/me — returns the authenticated user's profile row.
 *                      Useful for server-rendered views or mobile clients
 *                      that want to verify the session server-side.
 *
 * OTP routes (/send-otp) have been removed — no longer needed.
 */

const express = require('express')
const router = express.Router()
const { supabase } = require('../lib/supabaseClient')
const { authMiddleware } = require('../middleware/authMiddleware')

// ── GET /api/auth/me ──────────────────────────────────────────────────────
// Returns the authenticated user's profile from public.profiles.
// Requires a valid Supabase JWT in the Authorization header.
// Used by frontend to fetch fresh profile data server-side if needed.
router.get('/me', authMiddleware, async (req, res, next) => {
  try {
    // req.user is attached by authMiddleware after JWT verification
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', req.user.id)
      .single()

    if (error || !profile) {
      return res.status(404).json({
        success: false,
        error: 'Profile not found.',
      })
    }

    return res.json({ success: true, profile })
  } catch (err) {
    next(err)
  }
})

module.exports = router
