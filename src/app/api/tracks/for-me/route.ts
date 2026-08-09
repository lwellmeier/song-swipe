import { NextRequest, NextResponse } from 'next/server';
import SpotifyAPI from '@/lib/spotify';

// "Created For Me" - Personalized discovery based on user's taste
export async function GET(request: NextRequest) {
  const accessToken = request.cookies.get('spotify_access_token')?.value;
  const refreshToken = request.cookies.get('spotify_refresh_token')?.value;

  if (!accessToken || !refreshToken) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  try {
    const spotifyAPI = new SpotifyAPI(accessToken, refreshToken);
    
    // Get user's top tracks and artists for highly personalized recommendations
    const topTracks = await spotifyAPI.getUserTopTracks(10);
    const topArtists = await spotifyAPI.getUserTopArtists(10);
    
    if (topTracks.length === 0 && topArtists.length === 0) {
      return NextResponse.json({ 
        error: 'No listening history',
        message: 'You need some listening history to use "Created For Me". Try regular discovery first!' 
      }, { status: 400 });
    }

    // Use more seeds for better personalization
    const seedTracks = topTracks.slice(0, 3).map((t: any) => t.id);
    const seedArtists = topArtists.slice(0, 2).map((a: any) => a.id);

    let tracks;
    try {
      tracks = await spotifyAPI.getRecommendations(
        seedTracks,
        seedArtists,
        undefined,
        { popularityMin: 20 }, // Include some lesser-known tracks
        50
      );
    } catch (error) {
      // Fallback to search with artist names
      const artistNames = topArtists.slice(0, 3).map((a: any) => a.name);
      const artistQuery = artistNames[0]; // Use top artist
      
      tracks = await spotifyAPI.searchTracks({ artist: artistQuery }, 50);
    }

    return NextResponse.json({ 
      tracks,
      personalized: true,
      basedOn: {
        topArtists: topArtists.slice(0, 3).map((a: any) => a.name),
        topTracks: topTracks.slice(0, 3).map((t: any) => t.name),
      }
    });
  } catch (error: any) {
    console.error('Error getting personalized tracks:', error);
    return NextResponse.json({ 
      error: 'Failed to get personalized tracks',
      details: error.message 
    }, { status: 500 });
  }
}
