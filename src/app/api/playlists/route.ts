import { NextRequest, NextResponse } from 'next/server';
import SpotifyAPI from '@/lib/spotify';

// GET - Fetch user's playlists
export async function GET(request: NextRequest) {
  const accessToken = request.cookies.get('spotify_access_token')?.value;
  const refreshToken = request.cookies.get('spotify_refresh_token')?.value;

  if (!accessToken || !refreshToken) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  try {
    const spotifyAPI = new SpotifyAPI(accessToken, refreshToken);
    const playlists = await spotifyAPI.getUserPlaylists();
    
    return NextResponse.json({ playlists });
  } catch (error: any) {
    console.error('Error fetching playlists:', error);
    return NextResponse.json({ 
      error: 'Failed to fetch playlists',
      details: error.message 
    }, { status: 500 });
  }
}

// POST - Create new playlist
export async function POST(request: NextRequest) {
  const accessToken = request.cookies.get('spotify_access_token')?.value;
  const refreshToken = request.cookies.get('spotify_refresh_token')?.value;
  const userId = request.cookies.get('spotify_user_id')?.value;

  if (!accessToken || !refreshToken || !userId) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { name, description } = body;

    const spotifyAPI = new SpotifyAPI(accessToken, refreshToken);
    const playlist = await spotifyAPI.createPlaylist(
      userId,
      name || 'SongSwipe Discoveries',
      description || 'Songs I discovered on SongSwipe'
    );
    
    return NextResponse.json({ playlist });
  } catch (error: any) {
    console.error('Error creating playlist:', error);
    return NextResponse.json({ 
      error: 'Failed to create playlist',
      details: error.message 
    }, { status: 500 });
  }
}
