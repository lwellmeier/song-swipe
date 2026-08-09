import { NextRequest, NextResponse } from 'next/server';
import SpotifyAPI from '@/lib/spotify';

export async function GET(request: NextRequest) {
  const accessToken = request.cookies.get('spotify_access_token')?.value;
  const refreshToken = request.cookies.get('spotify_refresh_token')?.value;

  if (!accessToken || !refreshToken) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  const results: any = {
    timestamp: new Date().toISOString(),
    tests: [],
  };

  try {
    const spotifyAPI = new SpotifyAPI(accessToken, refreshToken);
    
    // Test 1: Get current user
    try {
      const user = await spotifyAPI.getCurrentUser();
      results.tests.push({
        test: 'getCurrentUser',
        status: 'success',
        data: { id: user.id, display_name: user.display_name },
      });
    } catch (error: any) {
      results.tests.push({
        test: 'getCurrentUser',
        status: 'failed',
        error: error.message,
        details: error.response?.data,
      });
    }

    // Test 2: Get available genre seeds
    try {
      const genres = await spotifyAPI.getAvailableGenreSeeds();
      results.tests.push({
        test: 'getAvailableGenreSeeds',
        status: 'success',
        count: genres.length,
        sample: genres.slice(0, 5),
      });
    } catch (error: any) {
      results.tests.push({
        test: 'getAvailableGenreSeeds',
        status: 'failed',
        error: error.message,
        details: error.response?.data,
      });
    }

    // Test 3: Get top tracks
    try {
      const topTracks = await spotifyAPI.getUserTopTracks(5);
      results.tests.push({
        test: 'getUserTopTracks',
        status: 'success',
        count: topTracks.length,
        sample: topTracks.map((t: any) => ({ name: t.name, id: t.id })),
      });
    } catch (error: any) {
      results.tests.push({
        test: 'getUserTopTracks',
        status: 'failed',
        error: error.message,
        details: error.response?.data,
      });
    }

    // Test 4: Get top artists
    try {
      const topArtists = await spotifyAPI.getUserTopArtists(5);
      results.tests.push({
        test: 'getUserTopArtists',
        status: 'success',
        count: topArtists.length,
        sample: topArtists.map((a: any) => ({ name: a.name, id: a.id })),
      });
    } catch (error: any) {
      results.tests.push({
        test: 'getUserTopArtists',
        status: 'failed',
        error: error.message,
        details: error.response?.data,
      });
    }

    // Test 5: Get recommendations with just genres
    try {
      const tracks = await spotifyAPI.getRecommendations(
        undefined,
        undefined,
        ['pop', 'rock'],
        {},
        10
      );
      results.tests.push({
        test: 'getRecommendations (genres only)',
        status: 'success',
        count: tracks.length,
        sample: tracks.slice(0, 3).map((t: any) => ({ name: t.name, artists: t.artists.map((a: any) => a.name) })),
      });
    } catch (error: any) {
      results.tests.push({
        test: 'getRecommendations (genres only)',
        status: 'failed',
        error: error.message,
        details: error.response?.data,
        stack: error.stack,
      });
    }

    // Test 6: Search tracks (fallback method)
    try {
      const tracks = await spotifyAPI.searchTracks({}, 10);
      results.tests.push({
        test: 'searchTracks (fallback)',
        status: 'success',
        count: tracks.length,
        sample: tracks.slice(0, 3).map((t: any) => ({ name: t.name, artists: t.artists.map((a: any) => a.name) })),
      });
    } catch (error: any) {
      results.tests.push({
        test: 'searchTracks (fallback)',
        status: 'failed',
        error: error.message,
        details: error.response?.data,
      });
    }

    // Test 7: Get recommendations with user's top tracks/artists
    try {
      const topTracks = await spotifyAPI.getUserTopTracks(2);
      const topArtists = await spotifyAPI.getUserTopArtists(2);
      
      const seedTracks = topTracks.map((t: any) => t.id);
      const seedArtists = topArtists.map((a: any) => a.id);
      
      const tracks = await spotifyAPI.getRecommendations(
        seedTracks,
        seedArtists,
        undefined,
        {},
        10
      );
      results.tests.push({
        test: 'getRecommendations (with user seeds)',
        status: 'success',
        count: tracks.length,
        sample: tracks.slice(0, 3).map((t: any) => ({ name: t.name, artists: t.artists.map((a: any) => a.name) })),
      });
    } catch (error: any) {
      results.tests.push({
        test: 'getRecommendations (with user seeds)',
        status: 'failed',
        error: error.message,
        details: error.response?.data,
      });
    }

    return NextResponse.json(results);
  } catch (error: any) {
    return NextResponse.json({
      error: 'Test suite failed',
      message: error.message,
      details: error.response?.data,
    }, { status: 500 });
  }
}
