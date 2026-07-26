/**
 * routes/listings.js
 *
 * Listing routes: CRUD + browse with filters.
 * STUB: Returns placeholder responses. Full logic in Step 4.
 */

const express = require('express')
const router = express.Router()

// GET /api/listings — browse all listings (with optional filters)
router.get('/', (req, res) => {
  res.json({ message: 'Listings browse route — coming in Step 4', listings: [] })
})

// GET /api/listings/:id — get a single listing
router.get('/:id', (req, res) => {
  res.json({ message: `Listing ${req.params.id} — coming in Step 4` })
})

// POST /api/listings — create a new listing
router.post('/', (req, res) => {
  res.json({ message: 'Create listing — coming in Step 4' })
})

// PUT /api/listings/:id — update a listing
router.put('/:id', (req, res) => {
  res.json({ message: `Update listing ${req.params.id} — coming in Step 4` })
})

// DELETE /api/listings/:id — delete a listing
router.delete('/:id', (req, res) => {
  res.json({ message: `Delete listing ${req.params.id} — coming in Step 4` })
})

module.exports = router
