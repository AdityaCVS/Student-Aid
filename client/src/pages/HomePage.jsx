/**
 * pages/HomePage.jsx
 *
 * Browse page — fetches real listings from Supabase.
 * Features: search (server-side ilike), category filter pills, listing grid.
 *
 * Data is fetched directly from Supabase (not via the Express backend)
 * because authenticated reads are allowed by RLS and don't need extra logic.
 */

import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabaseClient'
import Navbar from '../components/Navbar'
import ListingCard from '../components/ListingCard'
import { CATEGORIES, CATEGORY_COLORS } from '../utils/constants'
import { Search, PlusCircle, X, User, SlidersHorizontal } from 'lucide-react'

// Skeleton card for loading state
function SkeletonCard() {
  return (
    <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl overflow-hidden animate-pulse">
      <div className="aspect-[4/3] bg-slate-700" />
      <div className="p-4 space-y-3">
        <div className="h-3 w-16 bg-slate-700 rounded-full" />
        <div className="h-4 w-full bg-slate-700 rounded" />
        <div className="h-4 w-3/4 bg-slate-700 rounded" />
        <div className="h-6 w-20 bg-slate-700 rounded" />
        <div className="h-3 w-full bg-slate-700 rounded mt-2" />
      </div>
    </div>
  )
}

export default function HomePage() {
  const { user, profile } = useAuth()

  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [bannerDismissed, setBannerDismissed] = useState(false)

  const showProfileBanner = profile && !profile.name && !bannerDismissed

  // Debounce search input — avoid a query on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 350)
    return () => clearTimeout(timer)
  }, [search])

  // Fetch listings whenever category or search changes
  const fetchListings = useCallback(async () => {
    setLoading(true)

    let query = supabase
      .from('listings')
      .select('*, profiles!seller_id (id, name, avatar_url, trust_score)')
      .eq('status', 'Available')
      .order('created_at', { ascending: false })

    if (selectedCategory !== 'All') {
      query = query.eq('category', selectedCategory)
    }

    if (debouncedSearch.trim()) {
      query = query.ilike('title', `%${debouncedSearch.trim()}%`)
    }

    const { data, error } = await query

    if (!error) setListings(data || [])
    setLoading(false)
  }, [selectedCategory, debouncedSearch])

  useEffect(() => {
    fetchListings()
  }, [fetchListings])

  const hasFilters = selectedCategory !== 'All' || debouncedSearch.trim()

  return (
    <div className="min-h-screen bg-slate-900">
      <Navbar />

      {/* ── Profile completion banner ───────────────────────────────── */}
      {showProfileBanner && (
        <div className="bg-indigo-600/10 border-b border-indigo-500/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <User size={16} className="text-indigo-400 shrink-0" />
              <p className="text-sm text-slate-300">
                <span className="font-medium text-white">Almost there!</span>{' '}
                Add your name so buyers and sellers can recognise you.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <Link
                to={`/profile/${user?.id}`}
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium px-3 py-1.5 rounded-lg transition-colors"
              >
                Complete profile
              </Link>
              <button onClick={() => setBannerDismissed(true)} className="text-slate-500 hover:text-slate-300 transition-colors">
                <X size={15} />
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* ── Hero ──────────────────────────────────────────────────── */}
        <div className="text-center mb-10">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-3">
            Find deals via <span className="text-indigo-400">Student Aid</span>
          </h1>
          <p className="text-slate-400 max-w-md mx-auto text-sm">
            Buy and sell second-hand items exclusively within your college community.
          </p>
        </div>

        {/* ── Search bar ────────────────────────────────────────────── */}
        <div className="relative max-w-xl mx-auto mb-6">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search listings…"
            className="w-full bg-slate-800 border border-slate-700 focus:border-indigo-500 text-white placeholder-slate-500 rounded-2xl pl-11 pr-10 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
            >
              <X size={15} />
            </button>
          )}
        </div>

        {/* ── Category filter pills ─────────────────────────────────── */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-8 scrollbar-hide">
          {/* "All" pill */}
          <button
            onClick={() => setSelectedCategory('All')}
            className={`shrink-0 text-sm font-medium px-4 py-2 rounded-full border transition-all ${
              selectedCategory === 'All'
                ? 'bg-indigo-600 border-indigo-600 text-white'
                : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-500 hover:text-white'
            }`}
          >
            All
          </button>

          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(active ? 'All' : cat)}
                className={`shrink-0 text-sm font-medium px-4 py-2 rounded-full border transition-all ${
                  active
                    ? `${CATEGORY_COLORS[cat]} border-current`
                    : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-500 hover:text-white'
                }`}
              >
                {cat}
              </button>
            )
          })}
        </div>

        {/* ── Results header ────────────────────────────────────────── */}
        {!loading && (
          <div className="flex items-center justify-between mb-5">
            <p className="text-slate-400 text-sm">
              {listings.length === 0
                ? 'No listings found'
                : `${listings.length} listing${listings.length !== 1 ? 's' : ''}${hasFilters ? ' matching your filters' : ''}`
              }
            </p>
            {hasFilters && (
              <button
                onClick={() => { setSearch(''); setSelectedCategory('All') }}
                className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors"
              >
                <X size={12} /> Clear filters
              </button>
            )}
          </div>
        )}

        {/* ── Listing grid ──────────────────────────────────────────── */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : listings.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {listings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        ) : (
          /* Empty state */
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-10 max-w-sm">
              <p className="text-4xl mb-4">{hasFilters ? '🔍' : '🏪'}</p>
              <p className="text-white font-semibold mb-2">
                {hasFilters ? 'No listings match your search' : 'No listings yet'}
              </p>
              <p className="text-slate-500 text-sm mb-6">
                {hasFilters
                  ? 'Try different keywords or a different category.'
                  : 'Be the first to list something on Student Aid!'}
              </p>
              {!hasFilters && (
                <Link
                  to="/listings/new"
                  className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-colors"
                >
                  <PlusCircle size={16} /> Post a listing
                </Link>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
