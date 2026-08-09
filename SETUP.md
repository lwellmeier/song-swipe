# Song Swipe 🎵

Find & Explore new music with a Tinder-style swiping interface!

## Overview

**Song Swipe** is a Progressive Web App (PWA) that helps you discover new music on Spotify through an intuitive swipe interface. Swipe right on songs you love, left on ones you don't, and build your perfect playlist effortlessly.

## Features

✨ **Tinder-Style Swiping** - Intuitive swipe gestures to like or pass on songs  
🎵 **Spotify Integration** - Full integration with Spotify API for music discovery and playback  
🎛️ **Smart Filters** - Filter by genre, release year, popularity, and more  
📱 **Progressive Web App** - Install on any device for a native app experience  
🎨 **Beautiful UI** - Spotify-inspired design with smooth animations  
🔊 **Preview Playback** - Listen to 30-second previews before deciding  
📋 **Auto Playlists** - Liked songs automatically added to your Spotify playlist  
📊 **Swipe History** - Review all your past swipes and statistics  
⚙️ **Profile Settings** - Manage your playlist and view your discovery stats

## Tech Stack

- **Frontend**: Next.js 15 (App Router), React, TypeScript
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Spotify OAuth
- **API**: Spotify Web API
- **PWA**: next-pwa

## Prerequisites

Before you begin, ensure you have:

- Node.js 18+ installed
- A Spotify Developer account
- A Supabase account

## Setup Instructions

### 1. Clone the Repository

\`\`\`bash
git clone <repository-url>
cd song-swipe
npm install
\`\`\`

### 2. Spotify API Setup

1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Create a new app
3. Add redirect URI: `http://localhost:3000/api/auth/callback`
4. Copy your Client ID and Client Secret

### 3. Supabase Setup

1. Create a new project on [Supabase](https://supabase.com)
2. Go to SQL Editor and run the schema from `supabase/schema.sql`
3. Copy your project URL and anon key from Settings > API

### 4. Environment Variables

Copy `.env.local.example` to `.env.local` and fill in your credentials:

\`\`\`bash
cp .env.local.example .env.local
\`\`\`

Edit `.env.local`:

\`\`\`env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key

# Spotify
NEXT_PUBLIC_SPOTIFY_CLIENT_ID=your-spotify-client-id
SPOTIFY_CLIENT_SECRET=your-spotify-client-secret
NEXT_PUBLIC_SPOTIFY_REDIRECT_URI=http://localhost:3000/api/auth/callback

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
\`\`\`

### 5. Run the Development Server

\`\`\`bash
npm run dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Database Schema

The app uses three main tables in Supabase:

### `profiles`
Stores user profile information and Spotify account details.

### `swipe_history`
Records every swipe action (left or right) with track details.

### `filter_preferences`
Saves user's filter preferences for music discovery.

See `supabase/schema.sql` for the complete schema with Row Level Security policies.

## Project Structure

\`\`\`
song-swipe/
├── public/              # Static assets (manifest, icons)
├── src/
│   ├── app/            # Next.js App Router pages
│   │   ├── api/        # API routes (auth, tracks)
│   │   ├── discover/   # Main swipe interface
│   │   ├── history/    # Swipe history page
│   │   ├── settings/   # User settings page
│   │   └── page.tsx    # Landing page
│   ├── components/     # React components
│   │   ├── SwipeCard.tsx
│   │   ├── FilterModal.tsx
│   │   └── AudioPlayer.tsx
│   └── lib/           # Utilities and API clients
│       ├── supabase.ts
│       ├── spotify.ts
│       └── database.types.ts
├── supabase/
│   └── schema.sql     # Database schema
└── next.config.ts     # Next.js configuration
\`\`\`

## Key Features Explained

### 🎯 Swipe Interface
The core feature uses Framer Motion for smooth drag animations. Swipe right to like a song and automatically add it to your playlist, or left to pass.

### 🎨 Filters
Customize your discovery experience with:
- Genre selection
- Release year range
- Popularity range (0-100%)

### 📱 PWA Support
Install the app on your device for a native experience:
- Offline capability
- App icon on home screen
- Full-screen mode
- Fast loading with service workers

### 🔐 Authentication Flow
1. User clicks "Connect with Spotify"
2. Redirected to Spotify authorization
3. User grants permissions
4. Callback creates/updates user profile in Supabase
5. Access tokens stored in secure HTTP-only cookies

## API Routes

- `GET /api/auth/login` - Initiates Spotify OAuth flow
- `GET /api/auth/callback` - Handles OAuth callback
- `GET /api/auth/logout` - Clears session and logs out
- `POST /api/tracks/discover` - Fetches personalized track recommendations
- `POST /api/tracks/add-to-playlist` - Adds track to user's playlist

## Building for Production

\`\`\`bash
npm run build
npm start
\`\`\`

### Deploy to Vercel

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy!

Remember to update your Spotify app's redirect URI to your production URL.

## Environment Variables for Production

Update these for your production environment:

\`\`\`env
NEXT_PUBLIC_SPOTIFY_REDIRECT_URI=https://your-domain.com/api/auth/callback
NEXT_PUBLIC_APP_URL=https://your-domain.com
\`\`\`

## Future Enhancements

- [ ] Social features (share discoveries, friend recommendations)
- [ ] Advanced analytics and listening insights
- [ ] Multiple playlist support
- [ ] Daily discovery challenges
- [ ] Integration with other music services
- [ ] Collaborative playlists
- [ ] Artist/album exploration mode

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Support

If you encounter any issues or have questions:
1. Check the [Issues](https://github.com/your-username/song-swipe/issues) page
2. Create a new issue with details about your problem
3. Join our community discussions

## Acknowledgments

- Spotify for their amazing API
- Supabase for backend infrastructure
- The open-source community for all the incredible tools

---

Made with ❤️ for music lovers everywhere 🎵
\`\`\`

Happy Swiping! 🎉
