-- ============================================================================
-- HeritEase Database Verification & Optional Migration Script
-- ============================================================================
-- Note: You mentioned these tables already exist in your Supabase database.
-- All statements below use IF NOT EXISTS so existing tables and data are
-- NEVER overwritten or deleted.
--
-- You can run this in the Supabase SQL Editor to verify your schema.
-- ============================================================================

-- Ensure UUID generation extension is available
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Monuments table
CREATE TABLE IF NOT EXISTS monuments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  canonical_name TEXT NOT NULL,
  alternate_names JSONB NOT NULL DEFAULT '[]'::jsonb,
  city TEXT,
  region TEXT,
  country TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  commissioned_by TEXT,
  main_architect TEXT,
  overview TEXT,
  history TEXT,
  architecture TEXT,
  cultural_significance TEXT,
  timeline JSONB NOT NULL DEFAULT '[]'::jsonb,
  verification_status TEXT NOT NULL DEFAULT 'unreviewed',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Monument sources table
CREATE TABLE IF NOT EXISTS monument_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  monument_id UUID NOT NULL REFERENCES monuments(id) ON DELETE CASCADE,
  source_title TEXT,
  source_url TEXT,
  publisher TEXT,
  accessed_at TIMESTAMPTZ DEFAULT NOW(),
  notes TEXT
);

-- 3. Helpful index for source lookups by monument_id
CREATE INDEX IF NOT EXISTS idx_monument_sources_monument_id
  ON monument_sources (monument_id);

-- 3b. Ensure Built By columns exist on existing databases
ALTER TABLE monuments ADD COLUMN IF NOT EXISTS commissioned_by TEXT;
ALTER TABLE monuments ADD COLUMN IF NOT EXISTS main_architect TEXT;

-- 4. Quick verification query (read-only)
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN ('monuments', 'monument_sources');
