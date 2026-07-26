/**
 * routes/auth.js
 *
 * Auth routes: signup, login (OTP), verify OTP, logout.
 * STUB: Returns placeholder responses. Full logic in Step 2.
 */

const express = require('express')
const router = express.Router()

// POST /api/auth/signup — register with college email
router.post('/signup', (req, res) => {
  res.json({ message: 'Auth signup route — coming in Step 2' })
})

// POST /api/auth/login — send OTP to email
router.post('/login', (req, res) => {
  res.json({ message: 'Auth login route — coming in Step 2' })
})

// POST /api/auth/verify — verify OTP and return session
router.post('/verify', (req, res) => {
  res.json({ message: 'Auth verify route — coming in Step 2' })
})

// POST /api/auth/logout — invalidate session
router.post('/logout', (req, res) => {
  res.json({ message: 'Auth logout route — coming in Step 2' })
})

module.exports = router
