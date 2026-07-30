/**
 * routes/listings.js
 *
 * Listings endpoints:
 *
 *   POST /api/listings/upload-image   — upload one image to Cloudinary, return URL (protected)
 *   GET  /api/listings                — browse with optional ?search=&category=&status= filters
 *   GET  /api/listings/:id            — single listing with seller profile
 *   POST /api/listings                — create a new listing (protected)
 *   PUT  /api/listings/:id            — update own listing (protected, seller only)
 *   PATCH /api/listings/:id/status   — mark as Sold (protected, seller only)
 *   DELETE /api/listings/:id          — delete own listing (protected, seller only)
 *
 * NOTE ON SECURITY:
 *   We use the service-role Supabase client, so RLS is bypassed.
 *   Ownership is enforced manually by matching seller_id === req.user.id
 *   on every mutating operation. Never trust seller_id from the request body.
 */

const express = require('express')
const router = express.Router()
const { Readable } = require('stream')
const { supabase } = require('../lib/supabaseClient')
const { authMiddleware } = require('../middleware/authMiddleware')
const { upload } = require('../middleware/upload')
const { cloudinary } = require('../lib/cloudinary')

// ── Helper: stream a Buffer to Cloudinary ─────────────────────────────────
function uploadBufferToCloudinary(buffer, mimetype, options = {}) {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: 'student-aid/listings',
        resource_type: 'image',
        ...options,
      },
      (error, result) => {
        if (error) reject(error)
        else resolve(result)
      }
    )

    // Convert buffer to readable stream and pipe into Cloudinary's upload stream
    const readable = new Readable()
    readable.push(buffer)
    readable.push(null)
    readable.pipe(uploadStream)
  })
}

// ────────────────────────────────────────────────────────────────────────────
// POST /api/listings/upload-image
// Accepts a single image file (field name: "image"), uploads to Cloudinary,
// returns the secure URL. Protected — must be logged in.
// ────────────────────────────────────────────────────────────────────────────
router.post(
  '/upload-image',
  authMiddleware,
  upload.single('image'),
  async (req, res, next) => {
    try {
      if (!req.file) {
        return res.status(400).json({ success: false, error: 'No image file provided.' })
      }

      const result = await uploadBufferToCloudinary(req.file.buffer, req.file.mimetype)

      return res.json({
        success: true,
        url: result.secure_url,
        public_id: result.public_id,
      })
    } catch (err) {
      console.error('Cloudinary upload error:', err.message)
      next(err)
    }
  }
)

// ────────────────────────────────────────────────────────────────────────────
// GET /api/listings
// Browse available listings with optional filters.
// Query params:
//   search   — case-insensitive substring match on title
//   category — exact category name
//   status   — 'Available' (default) | 'Sold' | 'all'
// ────────────────────────────────────────────────────────────────────────────
router.get('/', async (req, res, next) => {
  try {
    const { search, category, status } = req.query
    const effectiveStatus = status === 'all' ? null : (status || 'Available')

    let query = supabase
      .from('listings')
      .select(`
        *,
        profiles!seller_id (id, name, avatar_url, trust_score)
      `)
      .order('created_at', { ascending: false })

    if (effectiveStatus) query = query.eq('status', effectiveStatus)
    if (category && category !== 'All') query = query.eq('category', category)
    if (search) query = query.ilike('title', `%${search}%`)

    const { data, error } = await query

    if (error) {
      return res.status(400).json({ success: false, error: error.message })
    }

    return res.json({ success: true, listings: data })
  } catch (err) {
    next(err)
  }
})

// ────────────────────────────────────────────────────────────────────────────
// GET /api/listings/:id
// Returns a single listing with the seller's full profile.
// ────────────────────────────────────────────────────────────────────────────
router.get('/:id', async (req, res, next) => {
  try {
    const { data: listing, error } = await supabase
      .from('listings')
      .select(`
        *,
        profiles!seller_id (id, name, avatar_url, trust_score, college_domain, bio, created_at)
      `)
      .eq('id', req.params.id)
      .single()

    if (error || !listing) {
      return res.status(404).json({ success: false, error: 'Listing not found.' })
    }

    return res.json({ success: true, listing })
  } catch (err) {
    next(err)
  }
})

// ────────────────────────────────────────────────────────────────────────────
// POST /api/listings
// Create a new listing. seller_id is always set from the JWT — never from body.
// ────────────────────────────────────────────────────────────────────────────
router.post('/', authMiddleware, async (req, res, next) => {
  try {
    const { title, description, category, price, condition, image_urls } = req.body

    // Basic server-side validation
    if (!title || !category || price === undefined || price === null || !condition) {
      return res.status(400).json({
        success: false,
        error: 'title, category, price, and condition are required.',
      })
    }

    const parsedPrice = parseFloat(price)
    if (isNaN(parsedPrice) || parsedPrice < 0) {
      return res.status(400).json({ success: false, error: 'price must be a non-negative number.' })
    }

    const insertPayload = {
      seller_id: req.user.id,          // ← enforced from JWT, never from body
      title: title.trim(),
      description: description?.trim() || null,
      category,
      price: parsedPrice,
      condition,
      image_urls: Array.isArray(image_urls) ? image_urls : [],
      status: 'Available',
    }

    // ── DIAGNOSTIC LOG ────────────────────────────────────────────────────
    console.log('\n=== POST /api/listings ===')
    console.log('req.user.id  :', req.user.id)
    console.log('payload      :', JSON.stringify(insertPayload, null, 2))
    console.log('supabase URL :', process.env.SUPABASE_URL)
    console.log('key prefix   :', process.env.SUPABASE_SERVICE_ROLE_KEY?.slice(0, 20), '...')
    // ─────────────────────────────────────────────────────────────────────

    const { data: listing, error } = await supabase
      .from('listings')
      .insert(insertPayload)
      .select()
      .single()

    if (error) {
      console.error('\n=== SUPABASE INSERT ERROR ===')
      console.error('message :', error.message)
      console.error('code    :', error.code)
      console.error('details :', error.details)
      console.error('hint    :', error.hint)
      console.error('full    :', JSON.stringify(error, Object.getOwnPropertyNames(error), 2))
      return res.status(400).json({ success: false, error: error.message })
    }

    return res.status(201).json({ success: true, listing })
  } catch (err) {
    next(err)
  }
})

// ────────────────────────────────────────────────────────────────────────────
// PUT /api/listings/:id
// Update own listing. Seller ownership enforced by .eq('seller_id', ...).
// ────────────────────────────────────────────────────────────────────────────
router.put('/:id', authMiddleware, async (req, res, next) => {
  try {
    const { title, description, category, price, condition, image_urls } = req.body
    const updates = {}

    if (title !== undefined) updates.title = title.trim()
    if (description !== undefined) updates.description = description?.trim() || null
    if (category !== undefined) updates.category = category
    if (price !== undefined) updates.price = parseFloat(price)
    if (condition !== undefined) updates.condition = condition
    if (image_urls !== undefined) updates.image_urls = image_urls

    const { data: listing, error } = await supabase
      .from('listings')
      .update(updates)
      .eq('id', req.params.id)
      .eq('seller_id', req.user.id)   // ← ownership gate
      .select()
      .single()

    if (error || !listing) {
      return res.status(403).json({ success: false, error: 'Not authorised or listing not found.' })
    }

    return res.json({ success: true, listing })
  } catch (err) {
    next(err)
  }
})

// ────────────────────────────────────────────────────────────────────────────
// PATCH /api/listings/:id/status
// Toggle status between Available and Sold. Seller only.
// ────────────────────────────────────────────────────────────────────────────
router.patch('/:id/status', authMiddleware, async (req, res, next) => {
  try {
    const { status } = req.body

    if (!['Available', 'Sold'].includes(status)) {
      return res.status(400).json({ success: false, error: 'status must be "Available" or "Sold".' })
    }

    const { data: listing, error } = await supabase
      .from('listings')
      .update({ status })
      .eq('id', req.params.id)
      .eq('seller_id', req.user.id)
      .select()
      .single()

    if (error || !listing) {
      return res.status(403).json({ success: false, error: 'Not authorised or listing not found.' })
    }

    return res.json({ success: true, listing })
  } catch (err) {
    next(err)
  }
})

// ────────────────────────────────────────────────────────────────────────────
// DELETE /api/listings/:id
// Hard delete. Seller only.
// ────────────────────────────────────────────────────────────────────────────
router.delete('/:id', authMiddleware, async (req, res, next) => {
  try {
    const { data: listing, error } = await supabase
      .from('listings')
      .delete()
      .eq('id', req.params.id)
      .eq('seller_id', req.user.id)
      .select()
      .single()

    if (error || !listing) {
      return res.status(403).json({ success: false, error: 'Not authorised or listing not found.' })
    }

    return res.json({ success: true, message: 'Listing deleted.' })
  } catch (err) {
    next(err)
  }
})

module.exports = router
