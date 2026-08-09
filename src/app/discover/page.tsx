'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import SwipeCard from '@/components/SwipeCard';
import FilterModal from '@/components/FilterModal';
import AudioPlayer from '@/components/AudioPlayer';
import { SpotifyTrack, TrackFilters } from '@/lib/spotify';
import { supabase } from '@/lib/supabase';
import { Filter, History, Settings, LogOut, RotateCcw } from 'lucide-react';

export default function DiscoverPage() {
  const router = useRouter();
  const [tracks, setTracks] = useState<SpotifyTrack[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [filters, setFilters] = useState<TrackFilters>({});
  const [availableGenres, setAvailableGenres] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPreviewUrl, setCurrentPreviewUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    // Check if user is authenticated
    const spotifyUserId = document.cookie
      .split('; ')
      .find(row => row.startsWith('spotify_user_id='))
      ?.split('=')[1];

    if (!spotifyUserId) {
      router.push('/');
      return;
    }

    setUserId(spotifyUserId);
    loadTracks();
    loadGenres();
  }, []);

  const loadTracks = async (newFilters?: TrackFilters) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/tracks/discover', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ filters: newFilters || filters }),
      });

      if (response.ok) {
        const data = await response.json();
        setTracks(data.tracks);
        setCurrentIndex(0);
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('Failed to load tracks:', response.status, errorData);
        
        // Show detailed error to user in development
        if (process.env.NODE_ENV === 'development') {
          alert(`Failed to load tracks: ${JSON.stringify(errorData, null, 2)}`);
        }
        
        // If unauthorized, redirect to login
        if (response.status === 401) {
          alert('Your session has expired. Please log in again.');
          router.push('/');
        }
      }
    } catch (error) {
      console.error('Error loading tracks:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadGenres = async () => {
    // Common Spotify genres
    const genres = [
      'pop', 'rock', 'hip-hop', 'electronic', 'jazz', 'classical',
      'country', 'r-n-b', 'indie', 'metal', 'folk', 'blues',
      'reggae', 'latin', 'soul', 'funk', 'punk', 'alternative'
    ];
    setAvailableGenres(genres);
  };

  const handleSwipe = async (direction: 'left' | 'right') => {
    const currentTrack = tracks[currentIndex];
    
    if (!currentTrack || !userId) return;

    // Save to swipe history
    try {
      const { data: userData } = await supabase
        .from('profiles')
        .select('user_id')
        .eq('spotify_id', userId)
        .single();

      if (userData) {
        await supabase.from('swipe_history').insert({
          user_id: (userData as any).user_id,
          track_id: currentTrack.id,
          track_name: currentTrack.name,
          artist_name: currentTrack.artists.map(a => a.name).join(', '),
          album_name: currentTrack.album.name,
          album_image_url: currentTrack.album.images[0]?.url,
          preview_url: currentTrack.preview_url,
          swipe_direction: direction,
          release_year: parseInt(currentTrack.album.release_date.split('-')[0]),
        } as any);
      }

      // If swiped right, add to playlist
      if (direction === 'right') {
        await addToPlaylist(currentTrack);
      }
    } catch (error) {
      console.error('Error saving swipe:', error);
    }

    // Move to next track
    setCurrentIndex(currentIndex + 1);
    setIsPlaying(false);
    setCurrentPreviewUrl(null);

    // Load more tracks if running low
    if (currentIndex >= tracks.length - 5) {
      loadTracks();
    }
  };

  const addToPlaylist = async (track: SpotifyTrack) => {
    try {
      await fetch('/api/tracks/add-to-playlist', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ trackUri: `spotify:track:${track.id}` }),
      });
    } catch (error) {
      console.error('Error adding to playlist:', error);
    }
  };

  const handleApplyFilters = (newFilters: TrackFilters) => {
    setFilters(newFilters);
    loadTracks(newFilters);
  };

  const handlePlayPreview = (previewUrl: string) => {
    if (currentPreviewUrl === previewUrl) {
      setIsPlaying(!isPlaying);
    } else {
      setCurrentPreviewUrl(previewUrl);
      setIsPlaying(true);
    }
  };

  const handleLogout = async () => {
    window.location.href = '/api/auth/logout';
  };

  const currentTrack = tracks[currentIndex];

  if (isLoading && tracks.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-black to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-green-500 mx-auto mb-4"></div>
          <p className="text-white text-xl">Loading tracks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-black to-gray-900">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-black/50 backdrop-blur-lg border-b border-gray-800">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-white">
            Song<span className="text-green-500">Swipe</span>
          </h1>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsFilterModalOpen(true)}
              className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-white transition-colors"
              title="Filters"
            >
              <Filter className="w-5 h-5" />
            </button>
            
            <button
              onClick={() => router.push('/history')}
              className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-white transition-colors"
              title="History"
            >
              <History className="w-5 h-5" />
            </button>
            
            <button
              onClick={() => router.push('/settings')}
              className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-white transition-colors"
              title="Settings"
            >
              <Settings className="w-5 h-5" />
            </button>
            
            <button
              onClick={handleLogout}
              className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-white transition-colors"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8 flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
        {currentTrack ? (
          <div className="relative w-full max-w-sm h-[600px]">
            <SwipeCard
              key={currentTrack.id}
              track={currentTrack}
              onSwipe={handleSwipe}
              onPlayPreview={handlePlayPreview}
            />
            
            {/* Remaining tracks indicator */}
            <div className="absolute -bottom-12 left-1/2 transform -translate-x-1/2 text-gray-400 text-sm">
              {tracks.length - currentIndex} tracks remaining
            </div>
          </div>
        ) : (
          <div className="text-center">
            <RotateCcw className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">No more tracks!</h2>
            <p className="text-gray-400 mb-6">Adjust your filters to discover more music</p>
            <button
              onClick={() => loadTracks()}
              className="bg-green-500 hover:bg-green-600 text-white px-8 py-3 rounded-full font-semibold transition-colors"
            >
              Load More Tracks
            </button>
          </div>
        )}
      </div>

      {/* Filter Modal */}
      <FilterModal
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        onApplyFilters={handleApplyFilters}
        currentFilters={filters}
        availableGenres={availableGenres}
      />

      {/* Audio Player */}
      <AudioPlayer
        previewUrl={currentPreviewUrl}
        isPlaying={isPlaying}
        onPlayPause={() => setIsPlaying(!isPlaying)}
      />
    </div>
  );
}
