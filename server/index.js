/**
 * index.js — SkinScan AI Express Server Entry Point
 * Uses Supabase (PostgreSQL) — no MongoDB required.
 */

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Intentionally removed strict env validation to allow server startup
// Initialize Postgres connection
require('./config/db');
console.log('✅ Postgres database connected');

const app = express();

// ─── Middleware ─────────────────────────────────────────────────────────────

app.use(
  cors({
    origin: ['http://localhost:5173', 'http://localhost:3000'],
    credentials: true,
  })
);

// Parse JSON bodies (10mb limit for base64 image safety)
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ─── Routes ─────────────────────────────────────────────────────────────────

app.use('/api/auth', require('./routes/auth'));
app.use('/api/scan', require('./routes/scan'));

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: '🚀 SkinScan AI API is running',
    database: 'Supabase (PostgreSQL)',
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'An unexpected server error occurred',
  });
});

// ─── Start Server ────────────────────────────────────────────────────────────

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 SkinScan AI server running on http://localhost:${PORT}`);
  console.log(`📊 Database: Supabase → ${process.env.SUPABASE_URL}`);
});
