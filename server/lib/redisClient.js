/**
 * lib/redisClient.js
 *
 * Initializes the Upstash Redis REST client.
 * Upstash uses an HTTP-based REST API (no persistent TCP connection needed),
 * which is perfect for serverless/edge environments.
 *
 * Usage: const { redis } = require('../lib/redisClient')
 *        await redis.set('key', 'value', { ex: 60 }) // expire in 60s
 *        const value = await redis.get('key')
 */

const { Redis } = require('@upstash/redis')

// Upstash provides a REST URL and token — no connection string needed
const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
})

module.exports = { redis }
