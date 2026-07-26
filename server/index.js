/**
 * index.js — Campus Marketplace Backend Entry Point
 *
 * Sets up:
 *  1. Express app with security + logging middleware
 *  2. All API route groups mounted under /api/*
 *  3. HTTP server (needed for Socket.io)
 *  4. Socket.io attached to the HTTP server (real-time chat — Step 5)
 *  5. Health check endpoint at GET /api/health
 */

require('dotenv').config() // Load .env FIRST before any other imports

const express = require('express')
const http = require('http')
const cors = require('cors')
const helmet = require('helmet')
const morgan = require('morgan')
const { Server } = require('socket.io')

// Route handlers
const authRoutes = require('./routes/auth')
const listingsRoutes = require('./routes/listings')
const chatRoutes = require('./routes/chat')
const usersRoutes = require('./routes/users')
const ratingsRoutes = require('./routes/ratings')

// Global error handler (must be imported after routes)
const { errorHandler } = require('./middleware/errorHandler')

// ── App & Server Setup ────────────────────────────────────────────────────
const app = express()

// Create a raw HTTP server so Socket.io can attach to it
// (Socket.io needs the raw Node.js server, not just Express)
const httpServer = http.createServer(app)

// ── Socket.io Setup ───────────────────────────────────────────────────────
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true,
  },
})

// Attach io to app so routes can emit events via req.app.get('io')
app.set('io', io)

// Socket.io connection handler — full implementation in Step 5
io.on('connection', (socket) => {
  console.log(`🔌 Socket connected: ${socket.id}`)

  socket.on('disconnect', () => {
    console.log(`🔌 Socket disconnected: ${socket.id}`)
  })
})

// ── Express Middleware Stack ──────────────────────────────────────────────

// Security headers (XSS protection, HSTS, etc.)
app.use(helmet())

// Enable CORS for the Vite dev server (and eventually Vercel)
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true, // Allow cookies/auth headers
  })
)

// HTTP request logging: 'dev' format shows colored method/status/time
app.use(morgan('dev'))

// Parse incoming JSON bodies
app.use(express.json())

// Parse URL-encoded bodies (for form submissions)
app.use(express.urlencoded({ extended: true }))

// ── Routes ────────────────────────────────────────────────────────────────

// Health check — hit this first to verify the server is alive
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'ok',
    message: '🏪 Campus Marketplace API is running',
    timestamp: new Date().toISOString(),
  })
})

// Mount route groups
app.use('/api/auth', authRoutes)
app.use('/api/listings', listingsRoutes)
app.use('/api/chat', chatRoutes)
app.use('/api/users', usersRoutes)
app.use('/api/ratings', ratingsRoutes)

// 404 handler — catches any unmatched routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  })
})

// Global error handler — MUST be last middleware
app.use(errorHandler)

// ── Start Server ──────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000

httpServer.listen(PORT, () => {
  console.log(`\n🚀 Server running on http://localhost:${PORT}`)
  console.log(`📡 Socket.io listening on port ${PORT}`)
  console.log(`🔍 Health check: http://localhost:${PORT}/api/health\n`)
})
