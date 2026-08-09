import { NextRequest, NextResponse } from 'next/server';
import SpotifyAPI from '@/lib/spotify';
import { randomBytes } from 'crypto';

export async function GET(request: NextRequest) {
  // Generate state for security
  const state = randomBytes(16).toString('hex');
  
  // Store state in cookie for verification
  const spotifyAPI = new SpotifyAPI();
  const authUrl = spotifyAPI.getAuthUrl(state);

  const response = NextResponse.redirect(authUrl);
  response.cookies.set('spotify_auth_state', state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 10, // 10 minutes
  });

  return response;
}
