import { NextRequest, NextResponse } from 'next/server';
import SpotifyAPI from '@/lib/spotify';

export async function POST(request: NextRequest) {
  const accessToken = request.cookies.get('spotify_access_token')?.value;
  const refreshToken = request.cookies.get('spotify_refresh_token')?.value;
  const userId = request.cookies.get('spotify_user_id')?.value;

  if (!accessToken || !refreshToken) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { filters = {} } = body;

    const spotifyAPI = new SpotifyAPI(accessToken, refreshToken);
    
    // Get already swiped track IDs to exclude them
    let swipedTrackIds: string[] = [];
    if (userId) {
      const { supabase } = await import('@/lib/supabase');
      const { data: userData } = await supabase
        .from('profiles')
        .select('user_id')
        .eq('spotify_id', userId)
        .maybeSingle();
      
      if (userData) {
        const { data: swipedTracks } = await supabase
          .from('swipe_history')
          .select('track_id')
          .eq('user_id', (userData as any).user_id);
        
        if (swipedTracks) {
          swipedTrackIds = swipedTracks.map((t: any) => t.track_id);
          console.log(`📋 Excluding ${swipedTrackIds.length} already-swiped tracks`);
        }
      }
    }
    
    let tracks = [];
    let method = 'search';
    
    console.log('📥 Request filters:', JSON.stringify(filters));
    
    // Remove offset from filters (causes Spotify API 400 errors)
    const { offset, ...cleanFilters } = filters || {};
    const requestedLimit = (filters && filters.limit) || 10;
    
    // Get more tracks than needed to account for duplicate filtering
    const fetchLimit = Math.min(requestedLimit * 3, 50); // Max 50 per Spotify API
    console.log(`🔍 Fetching ${fetchLimit} tracks (will return ${requestedLimit} after filtering)`);
    
    tracks = await spotifyAPI.searchTracks({ ...cleanFilters, limit: fetchLimit });
    
    // Filter out already-swiped tracks
    if (swipedTrackIds.length > 0) {
      const beforeCount = tracks.length;
      tracks = tracks.filter((track: any) => !swipedTrackIds.includes(track.id));
      console.log(`✂️ Filtered ${beforeCount - tracks.length} duplicate tracks`);
    }
    
    // Randomize order
    tracks = tracks.sort(() => Math.random() - 0.5);
    
    // Limit to requested amount
    tracks = tracks.slice(0, requestedLimit);
    
    console.log(`✅ Returning ${tracks.length} unique tracks (requested: ${requestedLimit})`);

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
