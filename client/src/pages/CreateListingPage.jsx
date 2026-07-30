/**
 * pages/CreateListingPage.jsx
 *
 * Form to create a new listing.
 *
 * IMAGE UPLOAD FLOW:
 *   1. User selects images → immediately uploaded to Cloudinary via backend
 *   2. Returned URLs are stored in state as uploadedUrls[]
 *   3. On final submit, the listing is created with those URLs
 *   This gives the user instant previews + progress feedback per image.
 *
 * Max 5 images per listing, each up to 5 MB.
 */

import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Navbar from '../components/Navbar'
import { CATEGORIES, CONDITIONS, CONDITION_COLORS } from '../utils/constants'
import {
  Upload, X, Loader2, ArrowLeft, ImagePlus, CheckCircle2, AlertCircle,
} from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../lib/axiosInstance'

const MAX_IMAGES = 5
const PRICE_REGEX = /^\d+(\.\d{0,2})?$/

export default function CreateListingPage() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const fileInputRef = useRef(null)

  // ── Form state ────────────────────────────────────────────────────────
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '',
    price: '',
    condition: '',
  })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  // ── Image state ───────────────────────────────────────────────────────
  // Each entry: { file, preview, url, uploading, error }
  const [images, setImages] = useState([])

  // ── Handlers ──────────────────────────────────────────────────────────
  function handleChange(e) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: '' }))
  }

  // Upload a single image file to the backend → Cloudinary
  async function uploadImage(file, index) {
    const formData = new FormData()
    formData.append('image', file)

    try {
      // Use fetch (not axios) to avoid the default application/json Content-Type
      // conflicting with multipart/form-data boundary
      const response = await fetch('/api/listings/upload-image', {
        method: 'POST',
        headers: { Authorization: `Bearer ${session.access_token}` },
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) throw new Error(data.error || 'Upload failed')

      setImages((prev) =>
        prev.map((img, i) =>
          i === index ? { ...img, url: data.url, uploading: false } : img
        )
      )
    } catch (err) {
      setImages((prev) =>
        prev.map((img, i) =>
          i === index ? { ...img, error: err.message, uploading: false } : img
        )
      )
      toast.error(`Failed to upload ${file.name}`)
    }
  }

  function handleFileSelect(e) {
    const files = Array.from(e.target.files)
    if (!files.length) return

    const remaining = MAX_IMAGES - images.length
    if (remaining <= 0) {
      toast.error(`Maximum ${MAX_IMAGES} images allowed`)
      return
    }

    const selected = files.slice(0, remaining)

    const newImages = selected.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
      url: null,
      uploading: true,
      error: null,
    }))

    setImages((prev) => {
      const updated = [...prev, ...newImages]
      // Start uploading each new image
      selected.forEach((file, i) => {
        uploadImage(file, prev.length + i)
      })
      return updated
    })

    // Reset input so the same file can be re-selected if needed
    e.target.value = ''
  }

  function removeImage(index) {
    setImages((prev) => {
      const updated = prev.filter((_, i) => i !== index)
      return updated
    })
  }

  // ── Validation ────────────────────────────────────────────────────────
  function validate() {
    const e = {}
    if (!form.title.trim()) e.title = 'Title is required.'
    if (!form.category) e.category = 'Please select a category.'
    if (!form.price) {
      e.price = 'Price is required.'
    } else if (!PRICE_REGEX.test(form.price) || parseFloat(form.price) < 0) {
      e.price = 'Enter a valid price (e.g. 250 or 99.50).'
    }
    if (!form.condition) e.condition = 'Please select a condition.'
    if (images.some((img) => img.uploading)) e.images = 'Please wait for images to finish uploading.'
    if (images.some((img) => img.error)) e.images = 'Some images failed to upload. Remove them and try again.'
    return e
  }

  // ── Submit ────────────────────────────────────────────────────────────
  async function handleSubmit(e) {
    e.preventDefault()
    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setSubmitting(true)

    try {
      const { data } = await api.post('/listings', {
        title: form.title.trim(),
        description: form.description.trim() || null,
        category: form.category,
        price: parseFloat(form.price),
        condition: form.condition,
        image_urls: images.filter((img) => img.url).map((img) => img.url),
      })

      toast.success('Listing posted! 🎉')
      navigate(`/listings/${data.listing.id}`)
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to create listing. Please try again.'
      setErrors({ form: msg })
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  const uploadedCount = images.filter((img) => img.url).length
  const uploadingCount = images.filter((img) => img.uploading).length

  return (
    <div className="min-h-screen bg-slate-900">
      <Navbar />

      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 text-slate-400 hover:text-white text-sm mb-4 transition-colors"
          >
            <ArrowLeft size={15} /> Back
          </button>
          <h1 className="text-2xl font-bold text-white">Create a listing</h1>
          <p className="text-slate-400 text-sm mt-1">Fill in the details about what you're selling.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6" noValidate>

          {/* Form-level error */}
          {errors.form && (
            <div className="flex items-start gap-3 bg-red-500/10 border border-red-500/30 rounded-xl p-4">
              <AlertCircle size={16} className="text-red-400 mt-0.5 shrink-0" />
              <p className="text-sm text-red-400">{errors.form}</p>
            </div>
          )}

          {/* ── Images ──────────────────────────────────────────────── */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-3">
              Photos
              <span className="text-slate-500 font-normal ml-2">({images.length}/{MAX_IMAGES})</span>
            </label>

            <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
              {/* Existing images */}
              {images.map((img, index) => (
                <div key={index} className="relative aspect-square rounded-xl overflow-hidden bg-slate-700">
                  <img src={img.preview} alt="" className="w-full h-full object-cover" />

                  {/* Uploading overlay */}
                  {img.uploading && (
                    <div className="absolute inset-0 bg-slate-900/70 flex items-center justify-center">
                      <Loader2 size={20} className="text-indigo-400 animate-spin" />
                    </div>
                  )}

                  {/* Success indicator */}
                  {img.url && (
                    <div className="absolute bottom-1.5 right-1.5">
                      <CheckCircle2 size={14} className="text-green-400 drop-shadow" />
                    </div>
                  )}

                  {/* Error indicator */}
                  {img.error && (
                    <div className="absolute inset-0 bg-red-900/60 flex items-center justify-center">
                      <AlertCircle size={16} className="text-red-300" />
                    </div>
                  )}

                  {/* Remove button */}
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute top-1 right-1 bg-slate-900/80 hover:bg-red-600 text-white rounded-full p-0.5 transition-colors"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}

              {/* Add photo button */}
              {images.length < MAX_IMAGES && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="aspect-square rounded-xl border-2 border-dashed border-slate-600 hover:border-indigo-500 hover:bg-indigo-500/5 flex flex-col items-center justify-center gap-1 transition-all group"
                >
                  <ImagePlus size={20} className="text-slate-500 group-hover:text-indigo-400 transition-colors" />
                  <span className="text-xs text-slate-500 group-hover:text-indigo-400">Add photo</span>
                </button>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleFileSelect}
            />

            {uploadingCount > 0 && (
              <p className="text-xs text-slate-400 mt-2 flex items-center gap-1.5">
                <Loader2 size={12} className="animate-spin text-indigo-400" />
                Uploading {uploadingCount} image{uploadingCount > 1 ? 's' : ''}…
              </p>
            )}
            {errors.images && <p className="text-xs text-red-400 mt-2">{errors.images}</p>}
          </div>

          {/* ── Title ────────────────────────────────────────────────── */}
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-slate-300 mb-2">
              Title <span className="text-red-400">*</span>
            </label>
            <input
              id="title"
              name="title"
              type="text"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Engineering Mathematics Textbook (3rd Ed.)"
              maxLength={120}
              className={`w-full bg-slate-800 text-white placeholder-slate-500 border rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 transition-all ${
                errors.title ? 'border-red-500 focus:ring-red-500/20' : 'border-slate-700 focus:ring-indigo-500/30 focus:border-indigo-500'
              }`}
            />
            {errors.title && <p className="mt-1.5 text-xs text-red-400">{errors.title}</p>}
          </div>

          {/* ── Category + Condition (two-column) ────────────────────── */}
          <div className="grid grid-cols-2 gap-4">
            {/* Category */}
            <div>
              <label htmlFor="category" className="block text-sm font-medium text-slate-300 mb-2">
                Category <span className="text-red-400">*</span>
              </label>
              <select
                id="category"
                name="category"
                value={form.category}
                onChange={handleChange}
                className={`w-full bg-slate-800 text-white border rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 transition-all appearance-none cursor-pointer ${
                  errors.category ? 'border-red-500 focus:ring-red-500/20' : 'border-slate-700 focus:ring-indigo-500/30 focus:border-indigo-500'
                }`}
              >
                <option value="" disabled>Select…</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              {errors.category && <p className="mt-1.5 text-xs text-red-400">{errors.category}</p>}
            </div>

            {/* Condition */}
            <div>
              <label htmlFor="condition" className="block text-sm font-medium text-slate-300 mb-2">
                Condition <span className="text-red-400">*</span>
              </label>
              <select
                id="condition"
                name="condition"
                value={form.condition}
                onChange={handleChange}
                className={`w-full bg-slate-800 text-white border rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 transition-all appearance-none cursor-pointer ${
                  errors.condition ? 'border-red-500 focus:ring-red-500/20' : 'border-slate-700 focus:ring-indigo-500/30 focus:border-indigo-500'
                }`}
              >
                <option value="" disabled>Select…</option>
                {CONDITIONS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              {errors.condition && <p className="mt-1.5 text-xs text-red-400">{errors.condition}</p>}
            </div>
          </div>

          {/* ── Price ────────────────────────────────────────────────── */}
          <div>
            <label htmlFor="price" className="block text-sm font-medium text-slate-300 mb-2">
              Price <span className="text-red-400">*</span>
              <span className="text-slate-500 font-normal ml-2">— enter 0 for free</span>
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-medium">₹</span>
              <input
                id="price"
                name="price"
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={handleChange}
                placeholder="0"
                className={`w-full bg-slate-800 text-white placeholder-slate-500 border rounded-xl pl-8 pr-4 py-3 text-sm outline-none focus:ring-2 transition-all ${
                  errors.price ? 'border-red-500 focus:ring-red-500/20' : 'border-slate-700 focus:ring-indigo-500/30 focus:border-indigo-500'
                }`}
              />
            </div>
            {errors.price && <p className="mt-1.5 text-xs text-red-400">{errors.price}</p>}
          </div>

          {/* ── Description ──────────────────────────────────────────── */}
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-slate-300 mb-2">
              Description
              <span className="text-slate-500 font-normal ml-2">— optional</span>
            </label>
            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe the item — condition details, edition, included accessories, reason for selling…"
              rows={4}
              maxLength={1000}
              className="w-full bg-slate-800 text-white placeholder-slate-500 border border-slate-700 focus:border-indigo-500 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all resize-none"
            />
            <div className="flex justify-end mt-1">
              <span className="text-xs text-slate-600">{form.description.length}/1000</span>
            </div>
          </div>

          {/* ── Submit ───────────────────────────────────────────────── */}
          <button
            type="submit"
            disabled={submitting || uploadingCount > 0}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-semibold py-3.5 rounded-xl transition-all duration-200"
          >
            {submitting ? (
              <><Loader2 size={16} className="animate-spin" /> Posting…</>
            ) : uploadingCount > 0 ? (
              <><Loader2 size={16} className="animate-spin" /> Uploading images…</>
            ) : (
              <><Upload size={16} /> Post listing</>
            )}
          </button>
        </form>
      </main>
    </div>
  )
}
