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
    
    // Get user's top artists and tracks for better recommendations
    const topArtists = await spotifyAPI.getUserTopArtists(5);
    const topTracks = await spotifyAPI.getUserTopTracks(5);

    const seedArtists = topArtists.map((artist: any) => artist.id);
    const seedTracks = topTracks.map((track: any) => track.id);

    // Get recommendations
    const tracks = await spotifyAPI.getRecommendations(
      seedTracks,
      seedArtists,
      filters?.genre ? [filters.genre] : undefined,
      filters,
      50
    );

    return NextResponse.json({ tracks });
  } catch (error: any) {
    console.error('Error getting tracks:', error);
    
    // If token expired, try to refresh
    if (error.response?.status === 401) {
      try {
        const spotifyAPI = new SpotifyAPI(accessToken, refreshToken);
        const newAccessToken = await spotifyAPI.refreshAccessToken();
        
        const response = NextResponse.json({ error: 'Token refreshed, please retry' }, { status: 401 });
        response.cookies.set('spotify_access_token', newAccessToken, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          maxAge: 60 * 60,
        });
        return response;
      } catch (refreshError) {
        return NextResponse.json({ error: 'Failed to refresh token' }, { status: 401 });
      }
    }

    return NextResponse.json({ error: 'Failed to get tracks' }, { status: 500 });
  }
}
