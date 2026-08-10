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
  const [filters, setFilters] = useState<TrackFilters>({ previewOnly: true }); // Default: only show tracks with previews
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
      const filtersToUse = newFilters || filters;
      console.log('🎵 Loading tracks with filters:', filtersToUse);
      
      const response = await fetch('/api/tracks/discover', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ filters: filtersToUse }),
      });

      if (response.ok) {
        const data = await response.json();
        setTracks(data.tracks);
        setCurrentIndex(0);
        console.log('✅ Loaded tracks via:', data.method);
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('❌ Failed to load tracks:', response.status, errorData);
        alert(`Failed to load tracks: ${errorData.error || 'Unknown error'}\n${errorData.details || ''}`);
        
        // If unauthorized, redirect to login
        if (response.status === 401) {
          setTimeout(() => router.push('/'), 2000);
        }
      }
    } catch (error) {
      console.error('❌ Error loading tracks:', error);
      alert('Network error loading tracks. Please check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const loadPersonalizedTracks = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/tracks/for-me');

      if (response.ok) {
        const data = await response.json();
        setTracks(data.tracks);
        setCurrentIndex(0);
        console.log('Loaded personalized tracks based on:', data.basedOn);
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('Failed to load personalized tracks:', errorData);
        alert(errorData.message || 'Could not load personalized tracks. Try regular discovery!');
      }
    } catch (error) {
      console.error('Error loading personalized tracks:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadRandomTracks = async () => {
    setIsLoading(true);
    try {
      // Generate random year range for variety
      const currentYear = new Date().getFullYear();
      const minYear = 1960;
      const maxYear = currentYear;
      
      // Generate two random years and sort them
      const year1 = Math.floor(Math.random() * (maxYear - minYear + 1)) + minYear;
      const year2 = Math.floor(Math.random() * (maxYear - minYear + 1)) + minYear;
      const randomStartYear = Math.min(year1, year2);
      const randomEndYear = Math.max(year1, year2);
      
      // Ensure at least 5 years between start and end for variety
      const adjustedEndYear = Math.max(randomEndYear, randomStartYear + 5);
      
      const randomFilters = {
        yearMin: randomStartYear,
        yearMax: Math.min(adjustedEndYear, currentYear),
        limit: 10
      };
      
      console.log('🎲 Loading completely random tracks with year range:', randomFilters.yearMin, '-', randomFilters.yearMax);
      
      const response = await fetch('/api/tracks/discover', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ filters: randomFilters }),
      });

      if (response.ok) {
        const data = await response.json();
        setTracks(data.tracks);
        setCurrentIndex(0);
        setFilters({}); // Clear filters display
        console.log('✨ Loaded random tracks:', data.tracks.length);
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('Failed to load random tracks:', errorData);
        alert('Failed to load random tracks. Please try again.');
      }
    } catch (error) {
      console.error('Error loading random tracks:', error);
      alert('Error loading random tracks. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const loadGenres = async () => {
    // Expanded genre list with mainstream and niche genres
    const genres = [
      // Mainstream
      'pop', 'rock', 'hip-hop', 'electronic', 'indie', 'r-n-b', 'country', 
      'alternative', 'dance', 'latin', 'soul', 'funk',
      // Niche/Specific
      'indie-pop', 'synth-pop', 'dream-pop', 'alt-rock', 'post-rock',
      'shoegaze', 'slowcore', 'bedroom-pop', 'lo-fi', 'chillwave',
      'vaporwave', 'future-bass', 'dubstep', 'drum-and-bass', 'techno',
      'house', 'deep-house', 'ambient', 'downtempo', 'trip-hop',
      'trap', 'cloud-rap', 'emo-rap', 'drill', 'phonk',
      'indie-rock', 'garage-rock', 'punk', 'post-punk', 'new-wave',
      'darkwave', 'goth', 'industrial', 'noise', 'experimental',
      'jazz', 'jazz-fusion', 'bebop', 'smooth-jazz',
      'blues', 'folk', 'singer-songwriter', 'acoustic',
      'metal', 'black-metal', 'death-metal', 'doom-metal',
      'reggae', 'ska', 'dub', 'dancehall',
      'afrobeat', 'afro-house', 'amapiano', 'bossa-nova',
      'k-pop', 'j-pop', 'anime', 'jpop',
      'psychedelic', 'psychedelic-rock', 'stoner-rock',
      'grunge', 'britpop', 'power-pop', 'pop-punk',
    ].sort();
    setAvailableGenres(genres);
  };

  const handleSwipe = async (direction: 'left' | 'right') => {
    const currentTrack = tracks[currentIndex];
    
    if (!currentTrack || !userId) {
      console.warn('⚠️ Cannot swipe: missing track or userId');
      return;
    }

    console.log('💫 Swiping', direction, ':', currentTrack.name);

    // Save to swipe history in Supabase
    try {
      const { data: userData, error: fetchError } = await supabase
        .from('profiles')
        .select('user_id')
        .eq('spotify_id', userId)
        .maybeSingle();

      if (fetchError) {
        console.error('❌ Error fetching user profile:', fetchError);
        return;
      }

      if (!userData) {
        console.error('❌ No profile found for spotify_id:', userId);
        console.log('💡 Try logging out and back in to recreate profile');
        return;
      }

      console.log('👤 User ID found:', (userData as any).user_id);

      const { error: insertError } = await supabase.from('swipe_history').insert({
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
        
      if (insertError) {
        console.error('❌ Error saving to history:', insertError);
        console.error('Details:', JSON.stringify(insertError, null, 2));
      } else {
        console.log('✅ Saved to history:', direction, currentTrack.name);
      }

      // If swiped right, add to Spotify playlist
      if (direction === 'right') {
        await addToPlaylist(currentTrack);
      }
    } catch (error) {
      console.error('❌ Exception saving swipe:', error);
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
              onClick={() => loadPersonalizedTracks()}
              className="px-3 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white transition-colors text-sm font-semibold flex items-center gap-1"
              title="Created For Me - Based on your taste"
            >
              <span>✨</span> For Me
            </button>
            
            <button
              onClick={() => loadRandomTracks()}
              className="px-3 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white transition-colors text-sm font-semibold flex items-center gap-1"
              title="Random - Completely randomized discovery"
            >
              <span>🎲</span> Random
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
              isPlaying={isPlaying}
              currentPreviewUrl={currentPreviewUrl}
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
