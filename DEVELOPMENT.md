# SongSwipe Development Guide

## Quick Start

\`\`\`bash
# Install dependencies
npm install

# Set up environment variables
cp .env.local.example .env.local
# Edit .env.local with your credentials

# Run development server
npm run dev
\`\`\`

## Development Workflow

### Running the App

\`\`\`bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
\`\`\`

### Testing Authentication Flow

1. Start the dev server: `npm run dev`
2. Navigate to http://localhost:3000
3. Click "Connect with Spotify"
4. Authorize the app
5. You'll be redirected to /discover

### Working with Supabase

The database schema is in `supabase/schema.sql`. To set up:

1. Create a Supabase project
2. Copy the SQL from `supabase/schema.sql`
3. Run it in the Supabase SQL Editor
4. Update your `.env.local` with the connection details

### Spotify API Development

Key endpoints used:
- `/me` - Get current user
- `/recommendations` - Get track recommendations
- `/search` - Search for tracks
- `/me/top/tracks` - Get user's top tracks
- `/playlists/{id}/tracks` - Add tracks to playlist

Rate limits: 180 requests per minute

### Component Architecture

- **SwipeCard**: Main swipe interface with drag gestures
- **FilterModal**: Filter configuration dialog
- **AudioPlayer**: Global audio player for previews
- **Page Components**: Full page layouts (Discover, History, Settings)

## Code Style

- Use TypeScript for all files
- Follow Airbnb style guide
- Use functional components with hooks
- Keep components small and focused
- Use Tailwind for styling

## Common Tasks

### Adding a New Filter

1. Update `TrackFilters` interface in `src/lib/spotify.ts`
2. Add UI in `FilterModal.tsx`
3. Update `searchTracks` or `getRecommendations` logic
4. Update `filter_preferences` table schema if needed

### Adding a New Page

1. Create folder in `src/app/[page-name]/`
2. Add `page.tsx` with your component
3. Link to it from navigation components
4. Add any API routes in `src/app/api/`

### Modifying Database Schema

1. Update `supabase/schema.sql`
2. Update `src/lib/database.types.ts`
3. Run migration in Supabase
4. Update related components

## Debugging

### Authentication Issues

Check:
- Spotify Client ID and Secret are correct
- Redirect URI matches in Spotify Dashboard
- Cookies are being set (check browser DevTools)
- Environment variables are loaded

### API Errors

- Check browser console for error messages
- Verify Spotify access token hasn't expired
- Check Supabase connection in Network tab
- Look at API route logs in terminal

### PWA Issues

- Clear service worker cache
- Check manifest.json is loading
- Verify icons are present in /public
- Test on actual device, not just desktop

## Performance Tips

- Images are optimized via Next.js Image component
- API calls are debounced and cached where possible
- Service worker caches static assets
- Supabase queries use indexes

## Security Considerations

- Never commit `.env.local` 
- Tokens stored in HTTP-only cookies
- Row Level Security enabled on all tables
- CORS configured for production domain
- Validate all user inputs

## Deployment Checklist

- [ ] Update environment variables for production
- [ ] Update Spotify redirect URI
- [ ] Test PWA installation
- [ ] Verify database migrations
- [ ] Check all API routes work
- [ ] Test on mobile devices
- [ ] Enable analytics (optional)

## Troubleshooting

### "Not authenticated" errors
Clear cookies and log in again

### Tracks not loading
Check Spotify API rate limits and token expiration

### Swipe history not saving
Verify Supabase Row Level Security policies

### PWA not installing
Check manifest.json and ensure running on HTTPS

## Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Spotify Web API](https://developer.spotify.com/documentation/web-api)
- [Supabase Documentation](https://supabase.com/docs)
- [Framer Motion](https://www.framer.com/motion/)
- [Tailwind CSS](https://tailwindcss.com/docs)
