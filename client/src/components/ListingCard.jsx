/**
 * components/ListingCard.jsx
 *
 * Reusable card displayed in the browse grid.
 * Clicking anywhere on the card navigates to /listings/:id.
 */

import { Link } from 'react-router-dom'
import { User, Tag } from 'lucide-react'
import { CATEGORY_COLORS, CONDITION_COLORS, formatPrice, timeAgo } from '../utils/constants'

// Category emoji icons for placeholder images
const CATEGORY_ICONS = {
  'Books':             '📚',
  'Electronics':       '💻',
  'Clothing':          '👕',
  'Cycles & Vehicles': '🚲',
  'Sports':            '⚽',
  'Furniture':         '🛋️',
  'Stationery':        '✏️',
  'Others':            '📦',
}

export default function ListingCard({ listing }) {
  const { id, title, price, category, condition, image_urls, profiles, created_at } = listing
  const hasImage = image_urls && image_urls.length > 0
  const sellerName = profiles?.name || 'Anonymous'

  return (
    <Link
      to={`/listings/${id}`}
      className="group bg-slate-800/60 border border-slate-700/50 rounded-2xl overflow-hidden hover:border-indigo-500/40 hover:shadow-lg hover:shadow-indigo-500/5 transition-all duration-300 hover:-translate-y-0.5 flex flex-col"
    >
      {/* Image area */}
      <div className="relative aspect-[4/3] bg-slate-700/50 overflow-hidden">
        {hasImage ? (
          <img
            src={image_urls[0]}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        ) : (
          /* Placeholder with category icon */
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-700 to-slate-800">
            <span className="text-5xl mb-2 opacity-60">{CATEGORY_ICONS[category] || '📦'}</span>
            <span className="text-xs text-slate-500">No photo</span>
          </div>
        )}

        {/* Condition badge — top-right */}
        <div className="absolute top-2.5 right-2.5">
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full backdrop-blur-sm bg-slate-900/70 ${CONDITION_COLORS[condition]}`}>
            {condition}
          </span>
        </div>

        {/* Image count badge if multiple */}
        {image_urls?.length > 1 && (
          <div className="absolute bottom-2.5 right-2.5 bg-slate-900/70 backdrop-blur-sm text-slate-300 text-xs px-2 py-0.5 rounded-full">
            +{image_urls.length - 1} more
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col gap-2 flex-1">
        {/* Category */}
        <div>
          <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full border ${CATEGORY_COLORS[category] || CATEGORY_COLORS['Others']}`}>
            <Tag size={10} />
            {category}
          </span>
        </div>

        {/* Title */}
        <h3 className="text-white font-semibold text-sm leading-snug line-clamp-2 group-hover:text-indigo-300 transition-colors">
          {title}
        </h3>

        {/* Price */}
        <p className="text-indigo-400 font-bold text-lg mt-auto">
          {formatPrice(price)}
        </p>

        {/* Footer: seller + time */}
        <div className="flex items-center justify-between text-xs text-slate-500 mt-1 border-t border-slate-700/50 pt-2">
          <div className="flex items-center gap-1.5">
            {profiles?.avatar_url ? (
              <img src={profiles.avatar_url} alt={sellerName} className="w-4 h-4 rounded-full object-cover" />
            ) : (
              <div className="w-4 h-4 bg-indigo-600/30 rounded-full flex items-center justify-center">
                <User size={8} className="text-indigo-400" />
              </div>
            )}
            <span className="truncate max-w-[80px]">{sellerName}</span>
          </div>
          <span>{timeAgo(created_at)}</span>
        </div>
      </div>
    </Link>
  )
}
