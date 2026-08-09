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
    
    let tracks;
    let method = 'unknown';
    
    // Try recommendations with user's top tracks/artists first
    try {
      const topArtists = await spotifyAPI.getUserTopArtists(5);
      const topTracks = await spotifyAPI.getUserTopTracks(5);

      if (topArtists.length > 0 || topTracks.length > 0) {
        const seedArtists = topArtists.slice(0, 2).map((artist: any) => artist.id);
        const seedTracks = topTracks.slice(0, 2).map((track: any) => track.id);

        try {
          tracks = await spotifyAPI.getRecommendations(
            seedTracks.length > 0 ? seedTracks : undefined,
            seedArtists.length > 0 ? seedArtists : undefined,
            undefined,
            filters,
            30
          );
          method = 'recommendations-with-user-seeds';
          console.log('Successfully got recommendations with user seeds');
        } catch (recError: any) {
          console.log('Recommendations with user seeds failed:', recError.message);
          throw recError; // Let it fall through to search fallback
        }
      } else {
        throw new Error('No top tracks or artists available');
      }
    } catch (error: any) {
      console.log('Using search fallback due to:', error.message);
      
      // Fallback to search
      tracks = await spotifyAPI.searchTracks(filters, 30);
      method = 'search-fallback';
      console.log(`Successfully got ${tracks.length} tracks via search`);
    }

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
