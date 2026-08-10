import axios from 'axios';

const SPOTIFY_AUTH_URL = 'https://accounts.spotify.com/authorize';
const SPOTIFY_TOKEN_URL = 'https://accounts.spotify.com/api/token';
const SPOTIFY_API_BASE = 'https://api.spotify.com/v1';

export interface SpotifyTrack {
  id: string;
  name: string;
  artists: Array<{ name: string; id: string }>;
  album: {
    name: string;
    images: Array<{ url: string; height: number; width: number }>;
    release_date: string;
  };
  preview_url: string | null;
  external_urls: {
    spotify: string;
  };
  popularity: number;
}

export interface TrackFilters {
  genre?: string;
  artist?: string;
  yearMin?: number;
  yearMax?: number;
  popularityMin?: number;
  popularityMax?: number;
  limit?: number;
  market?: string;
  previewOnly?: boolean;
}

export class SpotifyAPI {
  private accessToken: string | null = null;
  private refreshToken: string | null = null;

  constructor(accessToken?: string, refreshToken?: string) {
    this.accessToken = accessToken || null;
    this.refreshToken = refreshToken || null;
  }

  // Generate Spotify authorization URL
  getAuthUrl(state: string): string {
    const scopes = [
      'user-read-private',
      'user-read-email',
      'user-top-read',
      'playlist-modify-public',
      'playlist-modify-private',
      'user-library-read',
      'user-library-modify',
      'streaming',
      'user-read-playback-state',
      'user-modify-playback-state'
    ];

    const params = new URLSearchParams({
      client_id: process.env.NEXT_PUBLIC_SPOTIFY_CLIENT_ID!,
      response_type: 'code',
      redirect_uri: process.env.NEXT_PUBLIC_SPOTIFY_REDIRECT_URI!,
      state: state,
      scope: scopes.join(' '),
      show_dialog: 'true'
    });

    return `${SPOTIFY_AUTH_URL}?${params.toString()}`;
  }

  // Exchange authorization code for access token
  async getAccessToken(code: string): Promise<{ accessToken: string; refreshToken: string }> {
    const params = new URLSearchParams({
      grant_type: 'authorization_code',
      code: code,
      redirect_uri: process.env.NEXT_PUBLIC_SPOTIFY_REDIRECT_URI!,
    });

    const credentials = Buffer.from(
      `${process.env.NEXT_PUBLIC_SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`
    ).toString('base64');

    const response = await axios.post(SPOTIFY_TOKEN_URL, params, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Authorization: `Basic ${credentials}`,
      },
    });

    this.accessToken = response.data.access_token;
    this.refreshToken = response.data.refresh_token;

    return {
      accessToken: response.data.access_token,
      refreshToken: response.data.refresh_token,
    };
  }

  // Refresh the access token
  async refreshAccessToken(): Promise<string> {
    if (!this.refreshToken) {
      throw new Error('No refresh token available');
    }

    const params = new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: this.refreshToken,
    });

    const credentials = Buffer.from(
      `${process.env.NEXT_PUBLIC_SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`
    ).toString('base64');

    const response = await axios.post(SPOTIFY_TOKEN_URL, params, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Authorization: `Basic ${credentials}`,
      },
    });

    this.accessToken = response.data.access_token;
    return response.data.access_token;
  }

  // Get current user profile
  async getCurrentUser() {
    const response = await axios.get(`${SPOTIFY_API_BASE}/me`, {
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
      },
    });
    return response.data;
  }

  // Search for tracks with filters
  async searchTracks(filters: TrackFilters = {}, defaultLimit: number = 10): Promise<SpotifyTrack[]> {
    // Build a more flexible query
    let queryParts: string[] = [];
    
    // Ensure limit is a valid integer between 1 and 50
    const rawLimit = filters.limit || defaultLimit;
    const limit = Math.max(1, Math.min(Math.floor(rawLimit), 50));
    const market = filters.market || 'US';
    
    if (filters.genre) {
      queryParts.push(`genre:"${filters.genre}"`);
    }

    if (filters.artist) {
      queryParts.push(`artist:"${filters.artist}"`);
    }

    if (filters.yearMin && filters.yearMax) {
      queryParts.push(`year:${filters.yearMin}-${filters.yearMax}`);
    } else if (filters.yearMin) {
      queryParts.push(`year:${filters.yearMin}-${new Date().getFullYear()}`);
    } else if (filters.yearMax) {
      queryParts.push(`year:1900-${filters.yearMax}`);
    }

    // If no filters, search for recent popular tracks
    let query = queryParts.length > 0 ? queryParts.join(' ') : 'year:2020-2026';

    // Use axios params option for proper encoding
    const params = {
      q: query,
      type: 'track',
      limit: limit, // Already validated above
      market: market,
    };

    console.log('Calling Spotify search with params:', JSON.stringify(params));

    const response = await axios.get(`${SPOTIFY_API_BASE}/search`, {
      params, // Let axios handle parameter encoding
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
      },
    });

    let tracks = response.data.tracks.items;

    // Filter by popularity if specified
    if (filters.popularityMin !== undefined || filters.popularityMax !== undefined) {
      tracks = tracks.filter((track: SpotifyTrack) => {
        if (filters.popularityMin !== undefined && track.popularity < filters.popularityMin) {
          return false;
        }
        if (filters.popularityMax !== undefined && track.popularity > filters.popularityMax) {
          return false;
        }
        return true;
      });
    }

    return tracks;
  }

  // Get recommendations based on seed tracks/artists/genres
  async getRecommendations(
    seedTracks?: string[],
    seedArtists?: string[],
    seedGenres?: string[],
    filters: TrackFilters = {},
    defaultLimit: number = 20
  ): Promise<SpotifyTrack[]> {
    // Use filter limit and market if provided
    const limit = filters.limit || defaultLimit;
    const market = filters.market || 'US';
    
    // Build params object for axios (will be URL encoded automatically)
    const params: any = {
      market: market,
    };

    if (seedTracks && seedTracks.length > 0) {
      params.seed_tracks = seedTracks.slice(0, 5).join(',');
    }
    if (seedArtists && seedArtists.length > 0) {
      params.seed_artists = seedArtists.slice(0, 5).join(',');
    }
    if (seedGenres && seedGenres.length > 0) {
      params.seed_genres = seedGenres.slice(0, 5).join(',');
    }

    // Spotify requires at least one seed
    if (!params.seed_tracks && !params.seed_artists && !params.seed_genres) {
      throw new Error('At least one seed (track, artist, or genre) is required for recommendations');
    }

    // Only add limit if it's reasonable (1-100), default is 20 on Spotify side
    const finalLimit = Math.min(Math.max(limit, 1), 100);
    if (finalLimit !== 20) { // Only add if not default
      params.limit = finalLimit;
    }

    // Add popularity filters as integers (Spotify expects 0-100)
    if (filters.popularityMin !== undefined && filters.popularityMin >= 0 && filters.popularityMin <= 100) {
      params.min_popularity = filters.popularityMin;
    }
    if (filters.popularityMax !== undefined && filters.popularityMax >= 0 && filters.popularityMax <= 100) {
      params.max_popularity = filters.popularityMax;
    }

    console.log('Calling recommendations with params:', JSON.stringify(params));

    const response = await axios.get(
      `${SPOTIFY_API_BASE}/recommendations`,
      {
        params, // Let axios handle URL encoding
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
        },
      }
    );

    return response.data.tracks;
  }

  // Add track to playlist
  async addTrackToPlaylist(playlistId: string, trackUri: string): Promise<void> {
    await axios.post(
      `${SPOTIFY_API_BASE}/playlists/${playlistId}/tracks`,
      {
        uris: [trackUri],
      },
      {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
        },
      }
    );
  }

  // Create a new playlist
  async createPlaylist(userId: string, name: string, description: string): Promise<any> {
    const response = await axios.post(
      `${SPOTIFY_API_BASE}/users/${userId}/playlists`,
      {
        name: name,
        description: description,
        public: false,
      },
      {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
        },
      }
    );
    return response.data;
  }

  // Get available genre seeds
  async getAvailableGenreSeeds(): Promise<string[]> {
    const response = await axios.get(
      `${SPOTIFY_API_BASE}/recommendations/available-genre-seeds`,
      {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
        },
      }
    );
    return response.data.genres;
  }

  // Get user's top tracks for seed generation
  async getUserTopTracks(limit: number = 10): Promise<SpotifyTrack[]> {
    const response = await axios.get(
      `${SPOTIFY_API_BASE}/me/top/tracks?limit=${limit}`,
      {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
        },
      }
    );
    return response.data.items;
  }

  // Get user's top artists for seed generation
  async getUserTopArtists(limit: number = 10): Promise<any[]> {
    const response = await axios.get(
      `${SPOTIFY_API_BASE}/me/top/artists?limit=${limit}`,
      {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
        },
      }
    );
    return response.data.items;
  }
  // Get user's playlists
  async getUserPlaylists(limit: number = 50): Promise<any[]> {
    const response = await axios.get(
      `${SPOTIFY_API_BASE}/me/playlists?limit=${limit}`,
      {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
        },
      }
    );
    return response.data.items;
  }
}

export default SpotifyAPI;
