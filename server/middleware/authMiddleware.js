/**
 * middleware/authMiddleware.js
 *
 * Verifies the Supabase JWT token sent in the Authorization header.
 * Attaches the decoded user to req.user for downstream route handlers.
 *
 * STUB: Passes through all requests for now.
 * Full verification logic implemented in Step 2.
 *
 * Usage: router.get('/protected', authMiddleware, controller)
 */

const { supabase } = require('../lib/supabaseClient')

async function authMiddleware(req, res, next) {
  // STUB — Step 2 will implement full JWT verification:
  // 1. Extract Bearer token from Authorization header
  // 2. Call supabase.auth.getUser(token) to verify it
  // 3. Attach user to req.user
  // 4. Return 401 if invalid/missing

  // For now, just pass through
  next()
}

module.exports = { authMiddleware }
