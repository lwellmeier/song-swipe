-- Migration: Add limit and market columns to filter_preferences
-- Run this if you already have the filter_preferences table deployed

-- Add limit column (number of tracks to load)
ALTER TABLE filter_preferences 
ADD COLUMN IF NOT EXISTS limit INTEGER DEFAULT 30;

-- Add market column (region/country code)
ALTER TABLE filter_preferences 
ADD COLUMN IF NOT EXISTS market TEXT DEFAULT 'US';

-- Add comments for documentation
COMMENT ON COLUMN filter_preferences.limit IS 'Number of tracks to fetch per request (10-50)';
COMMENT ON COLUMN filter_preferences.market IS 'Spotify market/region code (e.g., US, GB, DE)';
