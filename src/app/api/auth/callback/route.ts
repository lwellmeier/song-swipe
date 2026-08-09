import { NextRequest, NextResponse } from 'next/server';
import SpotifyAPI from '@/lib/spotify';
import { supabase } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const storedState = request.cookies.get('spotify_auth_state')?.value;

  if (!code || !state || state !== storedState) {
    return NextResponse.redirect(new URL('/?error=auth_failed', request.url));
  }

  try {
    const spotifyAPI = new SpotifyAPI();
    const { accessToken, refreshToken } = await spotifyAPI.getAccessToken(code);

    // Get user info from Spotify
    const spotifyUser = await new SpotifyAPI(accessToken).getCurrentUser();

    // Check if user exists in Supabase
    const { data: existingUser } = await supabase
      .from('profiles')
      .select('*')
      .eq('spotify_id', spotifyUser.id)
      .maybeSingle();

    if (!existingUser) {
      // Create new user profile
      const { error } = await supabase.from('profiles').insert({
        spotify_id: spotifyUser.id,
        display_name: spotifyUser.display_name,
        email: spotifyUser.email,
        profile_image_url: spotifyUser.images?.[0]?.url || null,
      } as any);

      if (error) {
        console.error('Error creating profile:', error);
      }
    }

    // Store tokens in session/cookies
    const response = NextResponse.redirect(new URL('/discover', request.url));
    
    response.cookies.set('spotify_access_token', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60, // 1 hour
    });

    response.cookies.set('spotify_refresh_token', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });

    response.cookies.set('spotify_user_id', spotifyUser.id, {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });

    return response;
  } catch (error) {
    console.error('Error during callback:', error);
    return NextResponse.redirect(new URL('/?error=auth_failed', request.url));
  }
}
