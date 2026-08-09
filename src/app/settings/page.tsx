'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { ArrowLeft, User, Music, ExternalLink, Trash2, Plus, Check } from 'lucide-react';

interface UserProfile {
  spotify_id: string;
  display_name: string | null;
  email: string | null;
  profile_image_url: string | null;
  playlist_id: string | null;
}

interface SpotifyPlaylist {
  id: string;
  name: string;
  images: Array<{ url: string }>;
  tracks: { total: number };
}

export default function SettingsPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [playlists, setPlaylists] = useState<SpotifyPlaylist[]>([]);
  const [stats, setStats] = useState({
    totalSwipes: 0,
    likedTracks: 0,
    passedTracks: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isPlaylistsLoading, setIsPlaylistsLoading] = useState(false);
  const [showPlaylistSelector, setShowPlaylistSelector] = useState(false);
  const [isCreatingPlaylist, setIsCreatingPlaylist] = useState(false);

  useEffect(() => {
    loadProfile();
    loadStats();
    loadPlaylists();
  }, []);

  const loadPlaylists = async () => {
    setIsPlaylistsLoading(true);
    try {
      const response = await fetch('/api/playlists');
      if (response.ok) {
        const data = await response.json();
        setPlaylists(data.playlists || []);
      }
    } catch (error) {
      console.error('Error loading playlists:', error);
    } finally {
      setIsPlaylistsLoading(false);
    }
  };

  const loadProfile = async () => {
    try {
      const spotifyUserId = document.cookie
        .split('; ')
        .find(row => row.startsWith('spotify_user_id='))
        ?.split('=')[1];

      if (!spotifyUserId) {
        router.push('/');
        return;
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('spotify_id', spotifyUserId)
        .maybeSingle();

      if (error) {
        console.error('Error loading profile:', error);
      } else if (data) {
        setProfile(data);
      } else {
        console.warn('No profile found for user:', spotifyUserId);
        // Profile doesn't exist yet - this shouldn't happen but handle it gracefully
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const spotifyUserId = document.cookie
        .split('; ')
        .find(row => row.startsWith('spotify_user_id='))
        ?.split('=')[1];

      if (!spotifyUserId) return;

      const { data: userData } = await supabase
        .from('profiles')
        .select('user_id')
        .eq('spotify_id', spotifyUserId)
        .maybeSingle();

      if (!userData) return;

      const userId = (userData as any).user_id;

      // Get total swipes
      const { count: totalCount } = await supabase
        .from('swipe_history')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId);

      // Get liked tracks
      const { count: likedCount } = await supabase
        .from('swipe_history')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('swipe_direction', 'right');

      // Get passed tracks
      const { count: passedCount } = await supabase
        .from('swipe_history')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('swipe_direction', 'left');

      setStats({
        totalSwipes: totalCount || 0,
        likedTracks: likedCount || 0,
        passedTracks: passedCount || 0,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const handleClearHistory = async () => {
    if (!confirm('Are you sure you want to clear your swipe history? This action cannot be undone.')) {
      return;
    }

    try {
      const spotifyUserId = document.cookie
        .split('; ')
        .find(row => row.startsWith('spotify_user_id='))
        ?.split('=')[1];

      if (!spotifyUserId) return;

      const { data: userData } = await supabase
        .from('profiles')
        .select('user_id')
        .eq('spotify_id', spotifyUserId)
        .maybeSingle();

      if (!userData) return;

      await supabase
        .from('swipe_history')
        .delete()
        .eq('user_id', (userData as any).user_id);

      loadStats();
      alert('History cleared successfully!');
    } catch (error) {
      console.error('Error clearing history:', error);
      alert('Failed to clear history');
    }
  };

  const handleSelectPlaylist = async (playlistId: string) => {
    try {
      const response = await fetch('/api/playlists/select', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playlistId }),
      });

      if (response.ok) {
        setProfile({ ...profile!, playlist_id: playlistId });
        setShowPlaylistSelector(false);
        alert('Playlist selected successfully!');
      } else {
        alert('Failed to select playlist');
      }
    } catch (error) {
      console.error('Error selecting playlist:', error);
      alert('Failed to select playlist');
    }
  };

  const handleCreateNewPlaylist = async () => {
    setIsCreatingPlaylist(true);
    try {
      const response = await fetch('/api/playlists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'SongSwipe Discoveries',
          description: 'Songs I discovered on SongSwipe',
        }),
      });

      if (response.ok) {
        const data = await response.json();
        await handleSelectPlaylist(data.playlist.id);
        await loadPlaylists();
      } else {
        alert('Failed to create playlist');
      }
    } catch (error) {
      console.error('Error creating playlist:', error);
      alert('Failed to create playlist');
    } finally {
      setIsCreatingPlaylist(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-black to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-green-500 mx-auto mb-4"></div>
          <p className="text-white text-xl">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-black to-gray-900">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-black/50 backdrop-blur-lg border-b border-gray-800">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-white hover:text-green-500 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-semibold">Back</span>
          </button>
          
          <h1 className="text-2xl font-bold text-white">Settings</h1>
          
          <div className="w-20"></div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Profile Section */}
        <div className="bg-gray-800 rounded-2xl p-6 mb-6">
          <div className="flex items-center gap-4 mb-4">
            <User className="w-6 h-6 text-green-500" />
            <h2 className="text-xl font-bold text-white">Profile</h2>
          </div>
          
          <div className="flex items-center gap-4">
            {profile?.profile_image_url ? (
              <img
                src={profile.profile_image_url}
                alt="Profile"
                className="w-20 h-20 rounded-full"
              />
            ) : (
              <div className="w-20 h-20 rounded-full bg-gray-700 flex items-center justify-center">
                <User className="w-10 h-10 text-gray-500" />
              </div>
            )}
            
            <div className="flex-1">
              <h3 className="text-xl font-bold text-white">
                {profile?.display_name || 'User'}
              </h3>
              <p className="text-gray-400">{profile?.email}</p>
            </div>
          </div>
        </div>

        {/* Playlist Management Section */}
        <div className="bg-gray-800 rounded-2xl p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <Music className="w-6 h-6 text-green-500" />
              <h2 className="text-xl font-bold text-white">Liked Songs Playlist</h2>
            </div>
            <button
              onClick={() => setShowPlaylistSelector(!showPlaylistSelector)}
              className="text-sm text-green-500 hover:text-green-400 font-semibold"
            >
              {profile?.playlist_id ? 'Change' : 'Select'}
            </button>
          </div>

          {profile?.playlist_id && !showPlaylistSelector && (
            <a
              href={`https://open.spotify.com/playlist/${profile.playlist_id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between bg-gray-700 hover:bg-gray-600 rounded-lg p-4 transition-colors"
            >
              <div>
                <div className="font-semibold text-white">Current Playlist</div>
                <div className="text-sm text-gray-400">Liked tracks saved here</div>
              </div>
              <ExternalLink className="w-5 h-5 text-gray-400" />
            </a>
          )}

          {!profile?.playlist_id && !showPlaylistSelector && (
            <div className="text-center py-6">
              <p className="text-gray-400 mb-4">No playlist selected yet</p>
              <button
                onClick={() => setShowPlaylistSelector(true)}
                className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition-colors"
              >
                Choose Playlist
              </button>
            </div>
          )}

          {showPlaylistSelector && (
            <div className="space-y-3">
              <button
                onClick={handleCreateNewPlaylist}
                disabled={isCreatingPlaylist}
                className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white py-3 rounded-lg font-semibold transition-colors"
              >
                <Plus className="w-5 h-5" />
                {isCreatingPlaylist ? 'Creating...' : 'Create New Playlist'}
              </button>

              {isPlaylistsLoading ? (
                <div className="text-center py-4 text-gray-400">Loading playlists...</div>
              ) : (
                <div className="max-h-64 overflow-y-auto space-y-2">
                  {playlists.map((playlist) => (
                    <button
                      key={playlist.id}
                      onClick={() => handleSelectPlaylist(playlist.id)}
                      className="w-full flex items-center justify-between bg-gray-700 hover:bg-gray-600 rounded-lg p-3 transition-colors text-left"
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        {playlist.images[0] ? (
                          <img
                            src={playlist.images[0].url}
                            alt={playlist.name}
                            className="w-12 h-12 rounded"
                          />
                        ) : (
                          <div className="w-12 h-12 bg-gray-600 rounded flex items-center justify-center">
                            <Music className="w-6 h-6 text-gray-400" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-white truncate">{playlist.name}</div>
                          <div className="text-sm text-gray-400">{playlist.tracks.total} tracks</div>
                        </div>
                      </div>
                      {profile?.playlist_id === playlist.id && (
                        <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Playlist 
        </div>

        {/* Stats Section */}
        <div className="bg-gray-800 rounded-2xl p-6 mb-6">
          <h2 className="text-xl font-bold text-white mb-4">Statistics</h2>
          
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-500">
                {stats.totalSwipes}
              </div>
              <div className="text-sm text-gray-400 mt-1">Total Swipes</div>
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-bold text-green-500">
                {stats.likedTracks}
              </div>
              <div className="text-sm text-gray-400 mt-1">Liked</div>
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-bold text-gray-500">
                {stats.passedTracks}
              </div>
              <div className="text-sm text-gray-400 mt-1">Passed</div>
            </div>
          </div>

          {stats.totalSwipes > 0 && (
            <div className="mt-4 pt-4 border-t border-gray-700">
              <div className="text-sm text-gray-400 mb-2">Like Ratio</div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div
                  className="bg-green-500 h-2 rounded-full transition-all"
                  style={{
                    width: `${(stats.likedTracks / stats.totalSwipes) * 100}%`,
                  }}
                />
              </div>
              <div className="text-center text-sm text-gray-400 mt-1">
                {Math.round((stats.likedTracks / stats.totalSwipes) * 100)}% liked
              </div>
            </div>
          )}
        </div>

        {/* Playlist Section */}
        {profile?.playlist_id && (
          <div className="bg-gray-800 rounded-2xl p-6 mb-6">
            <div className="flex items-center gap-4 mb-4">
              <Music className="w-6 h-6 text-green-500" />
              <h2 className="text-xl font-bold text-white">Spotify Playlist</h2>
            </div>
            
            <a
              href={`https://open.spotify.com/playlist/${profile.playlist_id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between bg-gray-700 hover:bg-gray-600 rounded-lg p-4 transition-colors"
            >
              <div>
                <div className="font-semibold text-white">SongSwipe Discoveries</div>
                <div className="text-sm text-gray-400">{stats.likedTracks} tracks</div>
              </div>
              <ExternalLink className="w-5 h-5 text-gray-400" />
            </a>
          </div>
        )}

        {/* Actions Section */}
        <div className="bg-gray-800 rounded-2xl p-6">
          <h2 className="text-xl font-bold text-white mb-4">Actions</h2>
          
          <button
            onClick={handleClearHistory}
            className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white py-3 rounded-lg font-semibold transition-colors"
          >
            <Trash2 className="w-5 h-5" />
            Clear Swipe History
          </button>
        </div>

        {/* About Section */}
        <div className="mt-8 text-center text-gray-500 text-sm">
          <p>SongSwipe v1.0</p>
          <p className="mt-1">Made with ❤️ for music lovers</p>
        </div>
      </div>
    </div>
  );
}
