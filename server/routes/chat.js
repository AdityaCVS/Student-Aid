/**
 * routes/chat.js
 *
 * Chat routes: conversations and messages (REST side).
 * Real-time events handled via Socket.io in Step 5.
 * STUB: Returns placeholder responses. Full logic in Step 5.
 */

const express = require('express')
const router = express.Router()

// GET /api/chat/conversations — list user's conversations
router.get('/conversations', (req, res) => {
  res.json({ message: 'Conversations list — coming in Step 5', conversations: [] })
})

// GET /api/chat/conversations/:id/messages — get messages in a conversation
router.get('/conversations/:id/messages', (req, res) => {
  res.json({ message: `Messages for conversation ${req.params.id} — coming in Step 5`, messages: [] })
})

// POST /api/chat/conversations — start a new conversation
router.post('/conversations', (req, res) => {
  res.json({ message: 'Start conversation — coming in Step 5' })
})

module.exports = router
