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

    // Create or get Supabase auth user (using spotify_id as the unique identifier)
    // First, try to get existing profile
    const { data: existingProfile } = await supabase
      .from('profiles')
      .select('*')
      .eq('spotify_id', spotifyUser.id)
      .maybeSingle();

    if (!existingProfile) {
      // For this app, we'll use the service role to create a user entry
      // We use spotify_id as both the user_id and spotify_id for simplicity
      // In production, you'd want proper Supabase Auth integration
      
      // Create a deterministic UUID from spotify_id
      const crypto = require('crypto');
      const userId = crypto.createHash('sha256').update(spotifyUser.id).digest('hex').substring(0, 36);
      
      const { error: insertError } = await supabase.from('profiles').insert({
        user_id: userId,
        spotify_id: spotifyUser.id,
        display_name: spotifyUser.display_name,
        email: spotifyUser.email,
        profile_image_url: spotifyUser.images?.[0]?.url || null,
      } as any);

      if (insertError) {
        console.error('Error creating profile:', insertError);
        // Continue anyway - profile might already exist
      } else {
        console.log('✅ Created new profile for:', spotifyUser.display_name);
      }
    } else {
      console.log('✅ User profile exists:', spotifyUser.display_name);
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
