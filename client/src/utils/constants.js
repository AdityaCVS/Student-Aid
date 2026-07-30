/**
 * utils/constants.js
 *
 * Shared constants used across the listings UI.
 * Single source of truth — update here and all pages reflect the change.
 */

export const CATEGORIES = [
  'Books',
  'Electronics',
  'Clothing',
  'Cycles & Vehicles',
  'Sports',
  'Furniture',
  'Stationery',
  'Others',
]

export const CONDITIONS = ['New', 'Like New', 'Good', 'Fair', 'Poor']

// Tailwind classes for category badges (background + text)
export const CATEGORY_COLORS = {
  'Books':             'bg-blue-500/20 text-blue-400 border-blue-500/30',
  'Electronics':       'bg-purple-500/20 text-purple-400 border-purple-500/30',
  'Clothing':          'bg-pink-500/20 text-pink-400 border-pink-500/30',
  'Cycles & Vehicles': 'bg-green-500/20 text-green-400 border-green-500/30',
  'Sports':            'bg-orange-500/20 text-orange-400 border-orange-500/30',
  'Furniture':         'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  'Stationery':        'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
  'Others':            'bg-slate-500/20 text-slate-400 border-slate-500/30',
}

// Tailwind classes for condition badges
export const CONDITION_COLORS = {
  'New':       'bg-green-500/20 text-green-400',
  'Like New':  'bg-emerald-500/20 text-emerald-400',
  'Good':      'bg-yellow-500/20 text-yellow-400',
  'Fair':      'bg-orange-500/20 text-orange-400',
  'Poor':      'bg-red-500/20 text-red-400',
}

/**
 * Format a number as Indian Rupees.
 * formatPrice(1500)  → "₹1,500"
 * formatPrice(0)     → "Free"
 * formatPrice(1500.5) → "₹1,500.50"
 */
export function formatPrice(price) {
  const num = parseFloat(price)
  if (isNaN(num)) return '—'
  if (num === 0) return 'Free'
  return '₹' + num.toLocaleString('en-IN', {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })
}

/**
 * Returns a human-readable relative time string.
 * timeAgo('2024-01-01T12:00:00Z') → "3 days ago"
 */
export function timeAgo(dateString) {
  const seconds = Math.floor((Date.now() - new Date(dateString)) / 1000)
  if (seconds < 60)   return 'just now'
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
  if (seconds < 2592000) return `${Math.floor(seconds / 86400)}d ago`
  return new Date(dateString).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}
