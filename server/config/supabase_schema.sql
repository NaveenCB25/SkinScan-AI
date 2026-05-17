-- ============================================================
-- SkinScan AI — Supabase SQL Setup
-- Run this in your Supabase SQL Editor to create the tables.
-- ============================================================

-- 1. Users table
CREATE TABLE IF NOT EXISTS users (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username    TEXT UNIQUE NOT NULL CHECK (char_length(username) >= 3),
  email       TEXT UNIQUE NOT NULL,
  password    TEXT NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Scans table
CREATE TABLE IF NOT EXISTS scans (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  image_base64        TEXT NOT NULL,
  image_mime_type     TEXT DEFAULT 'image/jpeg',
  condition           TEXT NOT NULL,
  severity            TEXT NOT NULL CHECK (severity IN ('mild', 'moderate', 'severe')),
  cause               TEXT NOT NULL,
  remedy              TEXT NOT NULL,
  doctor_recommended  BOOLEAN DEFAULT FALSE,
  raw_response        TEXT,
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Index for fast per-user scan queries
CREATE INDEX IF NOT EXISTS idx_scans_user_id_created
  ON scans(user_id, created_at DESC);

-- 4. Auto-update updated_at on row changes
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER set_scans_updated_at
  BEFORE UPDATE ON scans
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- NOTE: Since the backend uses the service role key, RLS is
-- bypassed on the server side. If you want extra safety, you
-- can enable RLS on these tables — but it is not required.
-- ============================================================
