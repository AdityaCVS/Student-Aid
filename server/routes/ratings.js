/**
 * routes/ratings.js
 *
 * Rating routes: submit a rating after a completed transaction.
 * STUB: Returns placeholder responses. Full logic in Step 6.
 */

const express = require('express')
const router = express.Router()

// POST /api/ratings — submit a rating for a user after a transaction
router.post('/', (req, res) => {
  res.json({ message: 'Submit rating — coming in Step 6' })
})

// GET /api/ratings/:userId — get all ratings for a user
router.get('/:userId', (req, res) => {
  res.json({ message: `Ratings for user ${req.params.userId} — coming in Step 6`, ratings: [] })
})

module.exports = router
