/**
 * upload.js — Multer middleware for image uploads
 * Uses memory storage (buffers image for base64 encoding).
 * Limits: 5MB max, images only.
 */

const multer = require('multer');

// Use memory storage so we can access buffer for base64 encoding
const storage = multer.memoryStorage();

// File filter — only allow image MIME types
const fileFilter = (req, file, cb) => {
  const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];

  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true); // Accept
  } else {
    cb(
      new multer.MulterError('LIMIT_UNEXPECTED_FILE', 'Only image files (JPEG, PNG, WEBP) are allowed'),
      false
    );
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
});

// Global Multer error handler middleware
const handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File too large. Maximum allowed size is 5MB.',
      });
    }
    return res.status(400).json({
      success: false,
      message: `Upload error: ${err.message}`,
    });
  }
  next(err);
};

module.exports = { upload, handleUploadError };
