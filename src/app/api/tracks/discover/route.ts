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
    
    try {
      // Try to get user's top artists and tracks for better recommendations
      const topArtists = await spotifyAPI.getUserTopArtists(5);
      const topTracks = await spotifyAPI.getUserTopTracks(5);

      const seedArtists = topArtists.slice(0, 2).map((artist: any) => artist.id);
      const seedTracks = topTracks.slice(0, 2).map((track: any) => track.id);
      const seedGenres = filters?.genre ? [filters.genre] : [];

      // Need at least one seed
      if (seedArtists.length === 0 && seedTracks.length === 0 && seedGenres.length === 0) {
        // Use popular genres as fallback
        seedGenres.push('pop');
      }

      // Get recommendations
      tracks = await spotifyAPI.getRecommendations(
        seedTracks.length > 0 ? seedTracks : undefined,
        seedArtists.length > 0 ? seedArtists : undefined,
        seedGenres.length > 0 ? seedGenres : undefined,
        filters,
        50
      );
    } catch (topTracksError: any) {
      console.log('Could not get recommendations, using search fallback', topTracksError.message);
      
      // Fallback: Use search instead of recommendations
      try {
        tracks = await spotifyAPI.searchTracks(filters, 50);
      } catch (searchError: any) {
        console.error('Search fallback also failed:', searchError.message);
        // Last resort: return empty array or throw
        throw new Error('All track discovery methods failed');
      }
    }

    return NextResponse.json({ tracks });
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
