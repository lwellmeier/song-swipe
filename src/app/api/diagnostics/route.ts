import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const accessToken = request.cookies.get('spotify_access_token')?.value;
  const refreshToken = request.cookies.get('spotify_refresh_token')?.value;
  const userId = request.cookies.get('spotify_user_id')?.value;
  
  const diagnostics = {
    timestamp: new Date().toISOString(),
    auth: {
      hasAccessToken: !!accessToken,
      hasRefreshToken: !!refreshToken,
      hasUserId: !!userId,
      accessTokenLength: accessToken?.length || 0,
    },
    env: {
      hasSpotifyClientId: !!process.env.NEXT_PUBLIC_SPOTIFY_CLIENT_ID,
      hasSpotifyClientSecret: !!process.env.SPOTIFY_CLIENT_SECRET,
      hasSpotifyRedirectUri: !!process.env.NEXT_PUBLIC_SPOTIFY_REDIRECT_URI,
      hasSupabaseUrl: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
      hasSupabaseKey: !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      nodeEnv: process.env.NODE_ENV,
    },
  };
  
  return NextResponse.json(diagnostics);
}
