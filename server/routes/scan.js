/**
 * scan.js — Scan routes (all protected by JWT auth middleware)
 */

const express = require('express');
const router = express.Router();
const { analyzeScan, getScanHistory, deleteScan } = require('../controllers/scanController');
const { protect } = require('../middleware/auth');
const { upload, handleUploadError } = require('../middleware/upload');

// POST /api/scan/analyze — Upload + analyze image
router.post(
  '/analyze',
  protect,
  upload.single('image'), // 'image' is the form field name
  handleUploadError,
  analyzeScan
);

// GET /api/scan/history — Get scan history (supports ?search=&severity=&page=&limit=)
router.get('/history', protect, getScanHistory);

// DELETE /api/scan/:id — Delete a scan by ID
router.delete('/:id', protect, deleteScan);

module.exports = router;
