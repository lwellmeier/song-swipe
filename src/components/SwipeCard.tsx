'use client';

import { motion, useMotionValue, useTransform, PanInfo } from 'framer-motion';
import { SpotifyTrack } from '@/lib/spotify';
import { Heart, X, Play, Pause, ExternalLink } from 'lucide-react';

interface SwipeCardProps {
  track: SpotifyTrack;
  onSwipe: (direction: 'left' | 'right') => void;
  onPlayPreview?: (previewUrl: string) => void;
  isPlaying?: boolean;
  currentPreviewUrl?: string | null;
}

export default function SwipeCard({ track, onSwipe, onPlayPreview, isPlaying, currentPreviewUrl }: SwipeCardProps) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-30, 30]);
  const opacity = useTransform(x, [-200, -100, 0, 100, 200], [0, 1, 1, 1, 0]);

  const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 100) {
      const direction = info.offset.x > 0 ? 'right' : 'left';
      onSwipe(direction);
    }
  };

  const handlePlayPreview = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (track.preview_url && onPlayPreview) {
      onPlayPreview(track.preview_url);
    }
  };

  const isThisTrackPlaying = isPlaying && currentPreviewUrl === track.preview_url;

  const releaseYear = track.album.release_date.split('-')[0];
  const coverImage = track.album.images[0]?.url || '/placeholder-album.png';

  return (
    <motion.div
      className="absolute w-full max-w-sm h-[600px] cursor-grab active:cursor-grabbing"
      style={{ x, rotate, opacity }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={handleDragEnd}
      whileTap={{ scale: 0.95 }}
    >
      <div className="relative w-full h-full rounded-3xl overflow-hidden shadow-2xl bg-gradient-to-b from-gray-900 to-black">
        {/* Album Cover */}
        <div className="relative w-full h-2/3">
          <img
            src={coverImage}
            alt={`${track.name} album cover`}
            className="w-full h-full object-cover"
          />/Pause Button - Enhanced and Always Visible */}
          {track.preview_url ? (
            <motion.button
              onClick={handlePlayPreview}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 rounded-full p-8 transition-all shadow-2xl backdrop-blur-sm z-10 ${
                isThisTrackPlaying
                  ? 'bg-white/90 hover:bg-white'
                  : 'bg-green-500/90 hover:bg-green-600'
              }`}
              title={isThisTrackPlaying ? 'Pause' : 'Play 30s preview'}
            >
              {isThisTrackPlaying ? (
                <Pause className="w-10 h-10 text-black fill-black" />
              ) : (
                <Play className="w-10 h-10 text-white fill-white ml-1" />
              )}
            </motion.button>
          ) : (
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-gray-800/80 backdrop-blur-sm rounded-2xl px-6 py-4 z-10">
              <p className="text-white text-sm font-medium">No preview available</p>
              <p className="text-gray-400 text-xs mt-1">Full song on Spotify
          {!track.preview_url && (
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-gray-700/50 rounded-full px-6 py-3">
              <p className="text-white text-sm font-medium">No preview available</p>
            </div>
          )}

          {/* Spotify Link */}
          <a
            href={track.external_urls.spotify}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute top-4 right-4 bg-black/50 hover:bg-black/70 rounded-full p-2 transition-colors"
          >
            <ExternalLink className="w-5 h-5 text-white" />
          </a>
        </div>

        {/* Track Info */}
        <div className="absolute bottom-0 w-full p-6 text-white">
          <h2 className="text-3xl font-bold mb-2 truncate">{track.name}</h2>
          <p className="text-xl text-gray-300 mb-1 truncate">
            {track.artists.map(a => a.name).join(', ')}
          </p>
          <div className="flex items-center justify-between text-sm text-gray-400 mt-4">
            <span className="truncate mr-2">{track.album.name}</span>
            <span className="whitespace-nowrap">{releaseYear}</span>
          </div>
          
          {/* Popularity Bar */}
          <div className="mt-3">
            <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
              <span>Popularity</span>
              <span>{track.popularity}%</span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-1.5">
              <div
                className="bg-green-500 h-1.5 rounded-full transition-all"
                style={{ width: `${track.popularity}%` }}
              />
            </div>
          </div>
        </div>

        {/* Swipe Indicators */}
        <motion.div
          className="absolute top-1/4 left-8 text-6xl font-bold text-red-500 rotate-[-20deg] opacity-0 pointer-events-none"
          style={{ opacity: useTransform(x, [-150, -50], [1, 0]) }}
        >
          <div className="border-4 border-red-500 rounded-xl px-4 py-2">
            <X className="w-12 h-12" />
          </div>
        </motion.div>
        
        <motion.div
          className="absolute top-1/4 right-8 text-6xl font-bold text-green-500 rotate-[20deg] opacity-0 pointer-events-none"
          style={{ opacity: useTransform(x, [50, 150], [0, 1]) }}
        >
          <div className="border-4 border-green-500 rounded-xl px-4 py-2">
            <Heart className="w-12 h-12 fill-green-500" />
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
