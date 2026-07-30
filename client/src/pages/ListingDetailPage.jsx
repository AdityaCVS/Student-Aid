/**
 * pages/ListingDetailPage.jsx
 *
 * Full detail view for a single listing.
 * Features:
 *   - Image gallery (thumbnail strip + main image)
 *   - Full listing info (title, price, condition, category, description)
 *   - Seller profile card (name, trust score, join date)
 *   - "Contact Seller" button (links to chat — wired up in Step 5)
 *   - Seller controls: Mark as Sold / Mark as Available toggle, Delete
 */

import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabaseClient'
import Navbar from '../components/Navbar'
import {
  CATEGORY_COLORS, CONDITION_COLORS, formatPrice, timeAgo,
} from '../utils/constants'
import {
  ArrowLeft, User, Star, MessageCircle, Tag, CheckCircle,
  Loader2, Trash2, ChevronLeft, ChevronRight, AlertCircle,
} from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../lib/axiosInstance'

export default function ListingDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [listing, setListing] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [currentImage, setCurrentImage] = useState(0)
  const [actionLoading, setActionLoading] = useState(false)

  // ── Fetch listing ─────────────────────────────────────────────────────
  useEffect(() => {
    async function fetchListing() {
      setLoading(true)
      const { data, error } = await supabase
        .from('listings')
        .select('*, profiles!seller_id (id, name, avatar_url, trust_score, college_domain, bio, created_at)')
        .eq('id', id)
        .single()

      if (error || !data) {
        setNotFound(true)
      } else {
        setListing(data)
      }
      setLoading(false)
    }
    fetchListing()
  }, [id])

  const isSeller = user?.id === listing?.seller_id
  const seller = listing?.profiles

  // ── Toggle status (Available ↔ Sold) ─────────────────────────────────
  async function handleToggleStatus() {
    const newStatus = listing.status === 'Available' ? 'Sold' : 'Available'
    setActionLoading(true)
    try {
      const { data } = await api.patch(`/listings/${listing.id}/status`, { status: newStatus })
      setListing((prev) => ({ ...prev, status: data.listing.status }))
      toast.success(`Marked as ${newStatus}`)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update status')
    } finally {
      setActionLoading(false)
    }
  }

  // ── Delete listing ────────────────────────────────────────────────────
  async function handleDelete() {
    if (!window.confirm('Delete this listing permanently? This cannot be undone.')) return
    setActionLoading(true)
    try {
      await api.delete(`/listings/${listing.id}`)
      toast.success('Listing deleted')
      navigate('/')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete listing')
      setActionLoading(false)
    }
  }

  // ── Image navigation ─────────────────────────────────────────────────
  const images = listing?.image_urls || []
  function prevImage() { setCurrentImage((i) => (i === 0 ? images.length - 1 : i - 1)) }
  function nextImage() { setCurrentImage((i) => (i === images.length - 1 ? 0 : i + 1)) }

  // ── Loading state ────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900">
        <Navbar />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 animate-pulse">
          <div className="grid lg:grid-cols-2 gap-10">
            <div className="aspect-square bg-slate-800 rounded-2xl" />
            <div className="space-y-4">
              <div className="h-6 w-24 bg-slate-800 rounded-full" />
              <div className="h-8 w-full bg-slate-800 rounded" />
              <div className="h-8 w-1/2 bg-slate-800 rounded" />
              <div className="h-24 w-full bg-slate-800 rounded" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ── Not found ────────────────────────────────────────────────────────
  if (notFound) {
    return (
      <div className="min-h-screen bg-slate-900">
        <Navbar />
        <div className="flex flex-col items-center justify-center py-32 text-center">
          <p className="text-5xl mb-4">🔍</p>
          <h1 className="text-xl font-bold text-white mb-2">Listing not found</h1>
          <p className="text-slate-400 text-sm mb-6">It may have been deleted or the link is wrong.</p>
          <Link to="/" className="text-indigo-400 hover:text-indigo-300 text-sm transition-colors">← Back to listings</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-900">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {/* Back button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-slate-400 hover:text-white text-sm mb-6 transition-colors"
        >
          <ArrowLeft size={15} /> Back to listings
        </button>

        <div className="grid lg:grid-cols-2 gap-10">

          {/* ── Left: Image gallery ────────────────────────────────── */}
          <div className="space-y-3">
            {/* Main image */}
            <div className="relative aspect-square bg-slate-800 rounded-2xl overflow-hidden">
              {images.length > 0 ? (
                <>
                  <img
                    src={images[currentImage]}
                    alt={listing.title}
                    className="w-full h-full object-cover"
                  />
                  {/* Gallery nav */}
                  {images.length > 1 && (
                    <>
                      <button onClick={prevImage} className="absolute left-3 top-1/2 -translate-y-1/2 bg-slate-900/70 hover:bg-slate-900 text-white p-1.5 rounded-full transition-colors">
                        <ChevronLeft size={18} />
                      </button>
                      <button onClick={nextImage} className="absolute right-3 top-1/2 -translate-y-1/2 bg-slate-900/70 hover:bg-slate-900 text-white p-1.5 rounded-full transition-colors">
                        <ChevronRight size={18} />
                      </button>
                      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                        {images.map((_, i) => (
                          <button
                            key={i}
                            onClick={() => setCurrentImage(i)}
                            className={`w-1.5 h-1.5 rounded-full transition-all ${i === currentImage ? 'bg-white w-4' : 'bg-white/40'}`}
                          />
                        ))}
                      </div>
                    </>
                  )}

                  {/* Sold overlay */}
                  {listing.status === 'Sold' && (
                    <div className="absolute inset-0 bg-slate-900/60 flex items-center justify-center">
                      <span className="text-white font-bold text-2xl bg-red-600 px-6 py-2 rounded-xl rotate-[-12deg] shadow-lg">SOLD</span>
                    </div>
                  )}
                </>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-600">
                  <p className="text-5xl">📦</p>
                </div>
              )}
            </div>

            {/* Thumbnail strip */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto">
                {images.map((url, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentImage(i)}
                    className={`shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-all ${
                      i === currentImage ? 'border-indigo-500' : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── Right: Listing info ────────────────────────────────── */}
          <div className="space-y-6">
            {/* Category + Status badges */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full border ${CATEGORY_COLORS[listing.category] || CATEGORY_COLORS['Others']}`}>
                <Tag size={11} />
                {listing.category}
              </span>
              <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${CONDITION_COLORS[listing.condition]}`}>
                {listing.condition}
              </span>
              {listing.status === 'Sold' && (
                <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-red-500/20 text-red-400">
                  Sold
                </span>
              )}
            </div>

            {/* Title */}
            <h1 className="text-2xl font-bold text-white leading-snug">{listing.title}</h1>

            {/* Price */}
            <p className="text-3xl font-bold text-indigo-400">{formatPrice(listing.price)}</p>

            {/* Description */}
            {listing.description && (
              <div>
                <h2 className="text-sm font-medium text-slate-400 mb-2">Description</h2>
                <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">{listing.description}</p>
              </div>
            )}

            {/* Posted time */}
            <p className="text-xs text-slate-500">Posted {timeAgo(listing.created_at)}</p>

            {/* ── Seller card ──────────────────────────────────────── */}
            <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-4">
              <Link
                to={`/profile/${seller?.id}`}
                className="flex items-center gap-3 hover:opacity-80 transition-opacity"
              >
                {seller?.avatar_url ? (
                  <img src={seller.avatar_url} alt={seller.name} className="w-10 h-10 rounded-full object-cover" />
                ) : (
                  <div className="w-10 h-10 bg-indigo-600/30 rounded-full flex items-center justify-center">
                    <User size={18} className="text-indigo-400" />
                  </div>
                )}
                <div>
                  <p className="font-semibold text-white text-sm">{seller?.name || 'Anonymous'}</p>
                  <p className="text-xs text-slate-400">{seller?.college_domain}</p>
                </div>
                {seller?.trust_score > 0 && (
                  <div className="ml-auto flex items-center gap-1 text-yellow-400 text-sm font-medium">
                    <Star size={14} fill="currentColor" />
                    {Number(seller.trust_score).toFixed(1)}
                  </div>
                )}
              </Link>
            </div>

            {/* ── Actions ─────────────────────────────────────────── */}
            {isSeller ? (
              /* Seller controls */
              <div className="flex gap-3">
                <button
                  onClick={handleToggleStatus}
                  disabled={actionLoading}
                  className="flex-1 flex items-center justify-center gap-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-white text-sm font-medium py-3 rounded-xl transition-colors"
                >
                  {actionLoading ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <CheckCircle size={15} />
                  )}
                  {listing.status === 'Available' ? 'Mark as Sold' : 'Mark as Available'}
                </button>
                <button
                  onClick={handleDelete}
                  disabled={actionLoading}
                  className="p-3 bg-slate-700 hover:bg-red-600/80 disabled:opacity-50 text-slate-400 hover:text-white rounded-xl transition-colors"
                  title="Delete listing"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ) : listing.status === 'Available' ? (
              /* Buyer CTA */
              <Link
                to={`/chat/new?listing=${listing.id}&seller=${seller?.id}`}
                className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3.5 rounded-xl transition-colors"
              >
                <MessageCircle size={18} />
                Chat with seller
              </Link>
            ) : (
              <div className="flex items-center gap-2 bg-slate-800 border border-slate-700 rounded-xl p-3.5 text-slate-400 text-sm">
                <AlertCircle size={16} />
                This item has been sold.
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
