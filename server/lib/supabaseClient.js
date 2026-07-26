/**
 * lib/supabaseClient.js
 *
 * Initializes and exports a Supabase client for server-side use.
 * Uses the SERVICE ROLE KEY — this bypasses Row Level Security,
 * so it should ONLY be used on the server, never exposed to the browser.
 *
 * Usage: const { supabase } = require('../lib/supabaseClient')
 */

const { createClient } = require('@supabase/supabase-js')

const supabaseUrl = process.env.SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env')
}

// createClient with the service role key — full DB access, bypasses RLS
const supabase = createClient(supabaseUrl, supabaseServiceKey)

module.exports = { supabase }
