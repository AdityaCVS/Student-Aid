/**
 * middleware/authMiddleware.js
 *
 * Verifies the Supabase JWT sent by the frontend in every protected request.
 *
 * HOW IT WORKS:
 *   1. Extracts the Bearer token from the Authorization header
 *   2. Calls supabase.auth.getUser(token) — this hits Supabase's Auth API
 *      and returns the user if the JWT is valid and not expired
 *   3. Attaches the user object to req.user for downstream route handlers
 *   4. Returns 401 if the token is missing, invalid, or expired
 *
 * WHY NOT verify JWT locally?
 *   We could verify the JWT signature locally using the SUPABASE_JWT_SECRET.
 *   But calling getUser() also checks token revocation (e.g. after signOut).
 *   The extra network call is worth the correctness for a marketplace app.
 *
 * USAGE:
 *   const { authMiddleware } = require('../middleware/authMiddleware')
 *   router.get('/protected', authMiddleware, myController)
 */

const { supabase } = require('../lib/supabaseClient')

async function authMiddleware(req, res, next) {
  // 1. Pull the Authorization header
  const authHeader = req.headers['authorization']

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      error: 'Missing or malformed Authorization header. Expected: Bearer <token>',
    })
  }

  // 2. Extract the raw JWT
  const token = authHeader.split(' ')[1]

  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'No token provided.',
    })
  }

  // 3. Verify with Supabase — getUser() validates signature + expiry + revocation
  const { data, error } = await supabase.auth.getUser(token)

  if (error || !data?.user) {
    return res.status(401).json({
      success: false,
      error: 'Invalid or expired token. Please log in again.',
    })
  }

  // 4. Attach the verified user to the request object
  //    Downstream handlers access the caller's identity via req.user
  req.user = data.user

  next()
}

module.exports = { authMiddleware }
