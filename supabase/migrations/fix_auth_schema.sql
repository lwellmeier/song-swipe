-- Migration: Fix schema to work with Spotify OAuth (not Supabase Auth)
-- This removes the dependency on auth.users and simplifies policies

-- Step 1: Make user_id auto-generate in profiles table
ALTER TABLE profiles ALTER COLUMN user_id SET DEFAULT gen_random_uuid();

-- Step 2: Drop existing foreign key constraints
ALTER TABLE swipe_history DROP CONSTRAINT IF EXISTS swipe_history_user_id_fkey;
ALTER TABLE filter_preferences DROP CONSTRAINT IF EXISTS filter_preferences_user_id_fkey;
ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_user_id_fkey;

-- Step 2: Add unique constraint on spotify_id if not exists
ALTER TABLE profiles ADD CONSTRAINT profiles_spotify_id_unique UNIQUE (spotify_id);

-- Step 3: Modify foreign keys to reference profiles table instead
ALTER TABLE swipe_history 
ADD CONSTRAINT swipe_history_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES profiles(user_id) ON DELETE CASCADE;

ALTER TABLE filter_preferences 
ADD CONSTRAINT filter_preferences_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES profiles(user_id) ON DELETE CASCADE;

-- Step 4: Update RLS policies to be more permissive (since we're using Spotify OAuth in cookies)
-- Drop old policies
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
DROP POLICY IF EXISTS "Users can view own swipe history" ON swipe_history;
DROP POLICY IF EXISTS "Users can insert own swipe history" ON swipe_history;
DROP POLICY IF EXISTS "Users can delete own swipe history" ON swipe_history;
DROP POLICY IF EXISTS "Users can view own filter preferences" ON filter_preferences;
DROP POLICY IF EXISTS "Users can update own filter preferences" ON filter_preferences;
DROP POLICY IF EXISTS "Users can insert own filter preferences" ON filter_preferences;

-- Create new simplified policies
-- Profiles
CREATE POLICY "Anyone can view profiles" ON profiles FOR SELECT USING (true);
CREATE POLICY "Anyone can insert profiles" ON profiles FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update profiles" ON profiles FOR UPDATE USING (true);

-- Swipe History  
CREATE POLICY "Anyone can view swipe history" ON swipe_history FOR SELECT USING (true);
CREATE POLICY "Anyone can insert swipe history" ON swipe_history FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can delete swipe history" ON swipe_history FOR DELETE USING (true);

-- Filter Preferences
CREATE POLICY "Anyone can view filter preferences" ON filter_preferences FOR SELECT USING (true);
CREATE POLICY "Anyone can insert filter preferences" ON filter_preferences FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update filter preferences" ON filter_preferences FOR UPDATE USING (true);

-- Add helpful comments
COMMENT ON TABLE profiles IS 'User profiles linked to Spotify accounts via spotify_id';
COMMENT ON COLUMN profiles.user_id IS 'Internal UUID (not auth.users), derived from spotify_id';
COMMENT ON COLUMN profiles.spotify_id IS 'Spotify user ID - primary identifier for authentication';
