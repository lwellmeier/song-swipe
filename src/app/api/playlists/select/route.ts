// @ts-nocheck
import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// POST - Update user's selected playlist
export async function POST(request: NextRequest) {
  const userId = request.cookies.get('spotify_user_id')?.value;

  if (!userId) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { playlistId } = body;

    // Update playlist_id in profiles
    const { error } = await supabase
      .from('profiles')
      .update({ playlist_id: playlistId })
      .eq('spotify_id', userId);

    if (error) {
      console.error('Error updating playlist:', error);
      return NextResponse.json({ 
        error: 'Failed to update playlist',
        details: error.message 
      }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error updating playlist:', error);
    return NextResponse.json({ 
      error: 'Failed to update playlist',
      details: error.message 
    }, { status: 500 });
  }
}
