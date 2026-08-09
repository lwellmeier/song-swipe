'use client';

import { useState } from 'react';
import { motion, useMotionValue, useTransform, PanInfo } from 'framer-motion';
import { SpotifyTrack } from '@/lib/spotify';
import { Heart, X, Play, ExternalLink } from 'lucide-react';

interface SwipeCardProps {
  track: SpotifyTrack;
  onSwipe: (direction: 'left' | 'right') => void;
  onPlayPreview?: (previewUrl: string) => void;
}

export default function SwipeCard({ track, onSwipe, onPlayPreview }: SwipeCardProps) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-30, 30]);
  const opacity = useTransform(x, [-200, -100, 0, 100, 200], [0, 1, 1, 1, 0]);

  const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 100) {
      const direction = info.offset.x > 0 ? 'right' : 'left';
      onSwipe(direction);
    }
  };

  const handlePlayPreview = () => {
    if (track.preview_url && onPlayPreview) {
      onPlayPreview(track.preview_url);
    }
  };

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
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
          
          {/* Play Button - Click to preview track */}
          {track.preview_url && (
            <button
              onClick={handlePlayPreview}
              className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-green-500 hover:bg-green-600 rounded-full p-6 transition-all hover:scale-110 shadow-2xl"
              title="Play 30s preview"
            >
              <Play className="w-8 h-8 text-white fill-white" />
            </button>
          )}
          
          {/* No Preview Available */}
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
