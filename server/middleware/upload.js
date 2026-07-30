/**
 * middleware/upload.js
 *
 * Multer configuration for handling image file uploads.
 * Files are stored in memory (as a Buffer) so they can be streamed
 * directly to Cloudinary without writing to disk.
 *
 * Limits:
 *   - Max file size: 5 MB per image
 *   - Accepted MIME types: image/* only
 *   - Max 5 images per upload request
 */

const multer = require('multer')

// In-memory storage — files are available at req.file.buffer
const storage = multer.memoryStorage()

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
  },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true)
    } else {
      cb(new Error('Only image files are allowed (jpeg, png, webp, etc.)'), false)
    }
  },
})

module.exports = { upload }
