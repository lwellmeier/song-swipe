# Troubleshooting Guide

## Common Issues

### "Failed to load tracks" Error

**Symptoms:** 500 error when trying to load tracks on the discover page

**Possible Causes:**

1. **Spotify API Credentials Missing**
   - Check that `NEXT_PUBLIC_SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET` are set in Vercel environment variables
   - Verify they match your Spotify Developer Dashboard app

2. **Invalid Access Token**
   - Token might have expired
   - Try logging out and logging back in
   - Check browser console for detailed error messages

3. **No Listening History**
   - New Spotify accounts may not have top tracks/artists
   - Solution: The app should fallback to genre-based recommendations
   - If this fails, check server logs in Vercel

4. **Spotify API Rate Limiting**
   - Spotify allows 180 requests per minute
   - If exceeded, wait a minute and try again

5. **CORS Issues**
   - Ensure redirect URI in Spotify Dashboard matches your deployment URL
   - Format: `https://your-domain.com/api/auth/callback`

### Debug Steps:

1. **Check Vercel Logs**
   ```bash
   vercel logs
   ```
   Look for detailed error messages from the server

2. **Verify Environment Variables**
   In Vercel Dashboard → Your Project → Settings → Environment Variables
   - `NEXT_PUBLIC_SPOTIFY_CLIENT_ID`
   - `SPOTIFY_CLIENT_SECRET`
   - `NEXT_PUBLIC_SPOTIFY_REDIRECT_URI`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

3. **Test API Endpoints Manually**
   Open browser console and run:
   ```javascript
   fetch('/api/tracks/discover', {
     method: 'POST',
     headers: { 'Content-Type': 'application/json' },
     body: JSON.stringify({ filters: {} })
   }).then(r => r.json()).then(console.log)
   ```

4. **Check Spotify Token**
   In browser console:
   ```javascript
   document.cookie
   ```
   Look for `spotify_access_token` and `spotify_refresh_token`

### Authentication Issues

**Symptoms:** Redirect loops, "Not authenticated" errors

**Solutions:**

1. **Clear Cookies**
   - Clear all cookies for your domain
   - Log in again

2. **Verify Spotify App Settings**
   - Redirect URI must exactly match (including https/http)
   - App must not be in development mode quota exceeded

3. **Check Cookie Settings**
   - Cookies must be set with `sameSite: 'lax'`
   - In production, `secure: true` requires HTTPS

### Database Issues

**Symptoms:** Profile not saving, swipe history not recording

**Solutions:**

1. **Check Supabase Configuration**
   - Verify RLS policies are enabled
   - Check that schema was created correctly
   - Test connection in Supabase dashboard

2. **Run Schema**
   If tables are missing, run `supabase/schema.sql` in Supabase SQL Editor

### PWA Installation Issues

**Symptoms:** App won't install, no install prompt

**Solutions:**

1. **Icons Missing**
   - Ensure `icon-192x192.png` and `icon-512x512.png` exist in `/public`
   - Check manifest.json is accessible

2. **HTTPS Required**
   - PWAs require HTTPS (Vercel provides this automatically)
   - Service workers won't register on HTTP

3. **Clear Service Worker**
   In browser DevTools → Application → Service Workers → Unregister
   Then refresh the page

## Getting More Help

### Enable Detailed Logging

Add to your `.env.local`:
```
NODE_ENV=development
```

This will show detailed error messages in the browser.

### Vercel Logs

View real-time logs:
```bash
vercel logs --follow
```

### Spotify API Testing

Test your credentials:
```bash
curl -X POST "https://accounts.spotify.com/api/token" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=client_credentials&client_id=YOUR_CLIENT_ID&client_secret=YOUR_CLIENT_SECRET"
```

### Common Error Codes

- **401** - Authentication failed (expired token, invalid credentials)
- **403** - Forbidden (check Spotify app permissions)
- **404** - Endpoint not found (check API route paths)
- **429** - Rate limit exceeded (wait and retry)
- **500** - Server error (check Vercel logs for details)

## Production Checklist

Before deploying to production:

- [ ] All environment variables set in Vercel
- [ ] Spotify redirect URI updated to production URL
- [ ] Supabase schema deployed
- [ ] RLS policies enabled
- [ ] PWA icons uploaded
- [ ] Test authentication flow
- [ ] Test track discovery
- [ ] Test swipe functionality
- [ ] Test on mobile device
- [ ] Check browser console for errors
- [ ] Review Vercel function logs

## Still Having Issues?

1. Check the browser console for detailed error messages
2. Check Vercel logs for server-side errors
3. Verify all environment variables are set correctly
4. Try the authentication flow in an incognito window
5. Clear all cookies and try again
