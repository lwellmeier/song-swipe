# Quick Fix for "Insufficient client scope" Error

## The Problem
You logged in before the `user-top-read` scope was added to the app. Your current session doesn't have permission to access top tracks/artists.

## The Solution

### Option 1: Force Re-authorization (Recommended)
Visit this URL to force Spotify to show the authorization dialog again:
```
https://song-swipe-one.vercel.app/api/auth/logout
```

Then log in again from the homepage. This will grant all the required permissions.

### Option 2: Clear Cookies Manually
1. Open browser DevTools (F12)
2. Go to Application tab → Cookies
3. Delete all cookies for `song-swipe-one.vercel.app`
4. Refresh the page and log in again

### Option 3: Use Incognito/Private Window
Open the app in an incognito/private window and log in fresh.

## Why This Happens
The app requests these Spotify permissions (scopes):
- ✅ `user-read-private` - Read profile
- ✅ `user-read-email` - Read email
- ⚠️  `user-top-read` - **Read top tracks/artists** (RECENTLY ADDED)
- ✅ `playlist-modify-public` - Create/modify public playlists
- ✅ `playlist-modify-private` - Create/modify private playlists
- ✅ Other playback and library permissions

Once you re-authorize, the app will work perfectly!

## After Re-authorization
The app will:
1. ✅ Get your top tracks and artists for personalized recommendations
2. ✅ Use them as seeds for better music discovery
3. ✅ Fall back to genre-based discovery if you have no listening history yet

Try it now and the tracks should load! 🎵
