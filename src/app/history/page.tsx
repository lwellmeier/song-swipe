'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { ArrowLeft, Heart, X, ExternalLink } from 'lucide-react';

interface SwipeHistoryItem {
  id: string;
  track_id: string;
  track_name: string;
  artist_name: string;
  album_name: string | null;
  album_image_url: string | null;
  preview_url: string | null;
  swipe_direction: 'left' | 'right';
  release_year: number | null;
  created_at: string;
}

export default function HistoryPage() {
  const router = useRouter();
  const [history, setHistory] = useState<SwipeHistoryItem[]>([]);
  const [filter, setFilter] = useState<'all' | 'right' | 'left'>('all');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadHistory();
  }, [filter]);

  const loadHistory = async () => {
    setIsLoading(true);
    try {
      const spotifyUserId = document.cookie
        .split('; ')
        .find(row => row.startsWith('spotify_user_id='))
        ?.split('=')[1];

      if (!spotifyUserId) {
        router.push('/');
        return;
      }

      // Get user_id from profiles
      const { data: userData } = await supabase
        .from('profiles')
        .select('user_id')
        .eq('spotify_id', spotifyUserId)
        .maybeSingle();

      if (!userData) return;

      // Build query
      let query = supabase
        .from('swipe_history')
        .select('*')
        .eq('user_id', (userData as any).user_id)
        .order('created_at', { ascending: false });

      if (filter !== 'all') {
        query = query.eq('swipe_direction', filter);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error loading history:', error);
      } else {
        setHistory(data || []);
      }
    } catch (error) {
      console.error('Error loading history:', error);
    } finally {
      setIsLoading(false);
    }
  };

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
          
          <h1 className="text-2xl font-bold text-white">Swipe History</h1>
          
          <div className="w-20"></div>
        </div>
      </header>

      {/* Filters */}
      <div className="container mx-auto px-4 py-6">
        <div className="flex gap-2 justify-center">
          <button
            onClick={() => setFilter('all')}
            className={`px-6 py-2 rounded-full font-semibold transition-colors ${
              filter === 'all'
                ? 'bg-green-500 text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('right')}
            className={`px-6 py-2 rounded-full font-semibold transition-colors flex items-center gap-2 ${
              filter === 'right'
                ? 'bg-green-500 text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            <Heart className="w-4 h-4" />
            Liked
          </button>
          <button
            onClick={() => setFilter('left')}
            className={`px-6 py-2 rounded-full font-semibold transition-colors flex items-center gap-2 ${
              filter === 'left'
                ? 'bg-green-500 text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            <X className="w-4 h-4" />
            Passed
          </button>
        </div>
      </div>

      {/* History List */}
      <div className="container mx-auto px-4 pb-8">
        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-green-500 mx-auto mb-4"></div>
            <p className="text-gray-400">Loading history...</p>
          </div>
        ) : history.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-400 text-lg">No tracks in your history yet</p>
            <button
              onClick={() => router.push('/discover')}
              className="mt-4 bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-full font-semibold transition-colors"
            >
              Start Swiping
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {history.map((item) => (
              <div
                key={item.id}
                className="bg-gray-800 rounded-lg overflow-hidden hover:bg-gray-750 transition-colors"
              >
                <div className="relative aspect-square">
                  {item.album_image_url ? (
                    <img
                      src={item.album_image_url}
                      alt={item.track_name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-700 flex items-center justify-center">
                      <span className="text-gray-500 text-4xl">🎵</span>
                    </div>
                  )}
                  
                  {/* Swipe Direction Badge */}
                  <div
                    className={`absolute top-2 right-2 rounded-full p-2 ${
                      item.swipe_direction === 'right'
                        ? 'bg-green-500'
                        : 'bg-red-500'
                    }`}
                  >
                    {item.swipe_direction === 'right' ? (
                      <Heart className="w-4 h-4 text-white fill-white" />
                    ) : (
                      <X className="w-4 h-4 text-white" />
                    )}
                  </div>

                  {/* Spotify Link */}
                  <a
                    href={`https://open.spotify.com/track/${item.track_id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute bottom-2 right-2 bg-black/70 hover:bg-black rounded-full p-2 transition-colors"
                  >
                    <ExternalLink className="w-4 h-4 text-white" />
                  </a>
                </div>
                
                <div className="p-4">
                  <h3 className="font-bold text-white truncate">{item.track_name}</h3>
                  <p className="text-sm text-gray-400 truncate">{item.artist_name}</p>
                  {item.release_year && (
                    <p className="text-xs text-gray-500 mt-1">{item.release_year}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
