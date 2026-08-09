-- Create profiles table
-- Note: user_id is a UUID used internally, not referencing auth.users
-- since we use Spotify OAuth directly
CREATE TABLE profiles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  spotify_id TEXT UNIQUE NOT NULL,
  display_name TEXT,
  email TEXT,
  profile_image_url TEXT,
  playlist_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id),
  UNIQUE(spotify_id)
);

-- Create swipe_history table
CREATE TABLE swipe_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  track_id TEXT NOT NULL,
  track_name TEXT NOT NULL,
  artist_name TEXT NOT NULL,
  album_name TEXT,
  album_image_url TEXT,
  preview_url TEXT,
  swipe_direction TEXT CHECK (swipe_direction IN ('left', 'right')) NOT NULL,
  release_year INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  FOREIGN KEY (user_id) REFERENCES profiles(user_id) ON DELETE CASCADE
);

-- Create filter_preferences table
CREATE TABLE filter_preferences (
  id UUID DEFAUNOT NULL,
  genre TEXT,
  year_min INTEGER,
  year_max INTEGER,
  popularity_min INTEGER,
  popularity_max INTEGER,
  limit INTEGER DEFAULT 30,
  market TEXT DEFAULT 'US',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id),
  FOREIGN KEY (user_id) REFERENCES profiles(user_id) ON DELETE CASCADESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE swipe_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE filter_preferences ENABLE ROW LEVEL SECURITY;

-- Note: We use spotify_id stored in cookies for authentication
-- In production, consider using Supabase Auth with Spotify provider
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (true); -- Public read for now

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (true); -- Simplified for Spotify OAuth

CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (true); -- Simplified for Spotify OAuth profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);
true); -- Simplified for Spotify OAuth

CREATE POLICY "Users can insert own swipe history" ON swipe_history
  FOR INSERT WITH CHECK (true); -- Simplified for Spotify OAuth

CREATE POLICY "Users can delete own swipe history" ON swipe_history
  FOR DELETE USING (true); -- Simplified for Spotify OAuth

-- Filter preferences policies
CREATE POLICY "Users can view own filter preferences" ON filter_preferences
  FOR SELECT USING (true); -- Simplified for Spotify OAuth

CREATE POLICY "Users can update own filter preferences" ON filter_preferences
  FOR UPDATE USING (true); -- Simplified for Spotify OAuth

CREATE POLICY "Users can insert own filter preferences" ON filter_preferences
  FOR INSERT WITH CHECK (true); -- Simplified for Spotify OAuth

CREATE POLICY "Users can insert own filter preferences" ON filter_preferences
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create indexes
CREATE INDEX idx_swipe_history_user_id ON swipe_history(user_id);
CREATE INDEX idx_swipe_history_created_at ON swipe_history(created_at DESC);
CREATE INDEX idx_profiles_user_id ON profiles(user_id);
CREATE INDEX idx_filter_preferences_user_id ON filter_preferences(user_id);
