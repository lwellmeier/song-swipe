import { NextRequest, NextResponse } from 'next/server';
import SpotifyAPI from '@/lib/spotify';
import { supabase } from '@/lib/supabase';
import type { Database } from '@/lib/database.types';

type ProfileInsert = Database['public']['Tables']['profiles']['Insert'];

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

    console.log('🔐 Authenticating user:', spotifyUser.display_name, '(', spotifyUser.id, ')');

    // Check if profile exists
    const { data: existingProfile, error: fetchError } = await supabase
      .from('profiles')
      .select('*')
      .eq('spotify_id', spotifyUser.id)
      .maybeSingle();

    if (fetchError) {
      console.error('❌ Error fetching profile:', fetchError);
    }

    if (!existingProfile) {
      consolprofileData: ProfileInsert = {
        spotify_id: spotifyUser.id,
        display_name: spotifyUser.display_name,
        email: spotifyUser.email,
        profile_image_url: spotifyUser.images?.[0]?.url || null,
      };

      const { data: newProfile, error: insertError } = await supabase
        .from('profiles')
        .insert(profileData display_name: spotifyUser.display_name,
          email: spotifyUser.email,
          profile_image_url: spotifyUser.images?.[0]?.url || null,
        })
        .select()
        .single();

      if (insertError) {
        console.error('❌ Error creating profile:', insertError);
        return NextResponse.redirect(new URL('/?error=profile_creation_failed', request.url));
      } else {
        console.log('✅ Created new profile:', newProfile);
      }
    } else {
      console.log('✅ User profile exists');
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
