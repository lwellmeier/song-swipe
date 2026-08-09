import { NextRequest, NextResponse } from 'next/server';
import SpotifyAPI from '@/lib/spotify';
import { supabase } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  const accessToken = request.cookies.get('spotify_access_token')?.value;
  const refreshToken = request.cookies.get('spotify_refresh_token')?.value;
  const userId = request.cookies.get('spotify_user_id')?.value;

  if (!accessToken || !refreshToken || !userId) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { trackUri } = body;

    const spotifyAPI = new SpotifyAPI(accessToken, refreshToken);

    // Get user's profile to find playlist ID
    const { data: profile } = await supabase
      .from('profiles')
      .select('playlist_id')
      .eq('spotify_id', userId)
      .maybeSingle();

    let playlistId = (profile as any)?.playlist_id;

    // If no playlist exists, create one
    if (!playlistId) {
      const spotifyUser = await spotifyAPI.getCurrentUser();
      const playlist = await spotifyAPI.createPlaylist(
        spotifyUser.id,
        'SongSwipe Discoveries',
        'Songs I discovered and loved on SongSwipe'
      );
      
      playlistId = playlist.id;

      // Update profile with playlist ID
      const { data: userData } = await supabase
        .from('profiles')
        .select('user_id')
        .eq('spotify_id', userId)
        .maybeSingle();

      if (userData) {
        const updateData: any = { playlist_id: playlistId };
        const userId: any = (userData as any).user_id;
        await (supabase as any)
          .from('profiles')
          .update(updateData)
          .eq('user_id', userId);
      }
    }

    // Add track to playlist
    await spotifyAPI.addTrackToPlaylist(playlistId, trackUri);

    return NextResponse.json({ success: true, playlistId });
  } catch (error: any) {
    console.error('Error adding track to playlist:', error);
    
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

    return NextResponse.json({ error: 'Failed to add track to playlist' }, { status: 500 });
  }
}
