/**
 * routes/users.js
 *
 * User profile routes: get profile, update profile.
 * STUB: Returns placeholder responses. Full logic in Step 2/6.
 */

const express = require('express')
const router = express.Router()

// GET /api/users/:id — get a user's public profile
router.get('/:id', (req, res) => {
  res.json({ message: `User profile ${req.params.id} — coming in Step 2/6` })
})

// PUT /api/users/:id — update logged-in user's profile
router.put('/:id', (req, res) => {
  res.json({ message: `Update profile ${req.params.id} — coming in Step 2/6` })
})

module.exports = router
