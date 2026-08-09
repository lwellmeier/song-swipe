import { NextRequest, NextResponse } from 'next/server';
import SpotifyAPI from '@/lib/spotify';

export async function POST(request: NextRequest) {
  const accessToken = request.cookies.get('spotify_access_token')?.value;
  const refreshToken = request.cookies.get('spotify_refresh_token')?.value;

  if (!accessToken || !refreshToken) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { filters } = body;

    const spotifyAPI = new SpotifyAPI(accessToken, refreshToken);
    
    let tracks = [];
    let method = 'unknown';
    
    // ALWAYS use search as it's the most reliable
    // Recommendations API is returning 404 for this account
    console.log('Loading tracks with filters:', JSON.stringify(filters));
    
    tracks = await spotifyAPI.searchTracks(filters);
    method = 'search';
    
    console.log(`Successfully loaded ${tracks.length} tracks via search`);

    return NextResponse.json({ tracks, method });
  } catch (error: any) {
    console.error('Error getting tracks:', error);
    console.error('Error details:', error.response?.data || error.message);
    
    // If token expired, try to refresh
    if (error.response?.status === 401) {
      try {
        const spotifyAPI = new SpotifyAPI(accessToken, refreshToken);
        const newAccessToken = await spotifyAPI.refreshAccessToken();
        
        const response = NextResponse.json({ 
          error: 'Token refreshed, please retry',
          details: 'Your session expired. Please refresh the page.' 
        }, { status: 401 });
        response.cookies.set('spotify_access_token', newAccessToken, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          maxAge: 60 * 60,
        });
        return response;
      } catch (refreshError: any) {
        console.error('Failed to refresh token:', refreshError);
        return NextResponse.json({ 
          error: 'Failed to refresh token',
          details: 'Please log in again',
          message: refreshError.message 
        }, { status: 401 });
      }
    }

    // Return detailed error for debugging
    return NextResponse.json({ 
      error: 'Failed to get tracks',
      details: error.response?.data?.error?.message || error.message,
      statusCode: error.response?.status,
      hint: 'Check server logs for more details'
    }, { status: 500 });
  }
}
