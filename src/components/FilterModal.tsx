'use client';

import { useState } from 'react';
import { X, Filter } from 'lucide-react';
import { TrackFilters } from '@/lib/spotify';

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyFilters: (filters: TrackFilters) => void;
  currentFilters: TrackFilters;
  availableGenres?: string[];
}

export default function FilterModal({
  isOpen,
  onClose,
  onApplyFilters,
  currentFilters,
  availableGenres = []
}: FilterModalProps) {
  const [filters, setFilters] = useState<TrackFilters>(currentFilters);

  if (!isOpen) return null;

  const handleApply = () => {
    onApplyFilters(filters);
    onClose();
  };

  const handleReset = () => {
    setFilters({});
  };

  const currentYear = new Date().getFullYear();

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-800">
          <div className="flex items-center gap-2">
            <Filter className="w-6 h-6 text-green-500" />
            <h2 className="text-2xl font-bold text-white">Filters</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Filters */}
        <div className="p-6 space-y-6">
          {/* Genre */}
          {availableGenres.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Genre
              </label>
              <select
                value={filters.genre || ''}
                onChange={(e) => setFilters({ ...filters, genre: e.target.value || undefined })}
                className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 border border-gray-700 focus:border-green-500 focus:outline-none"
              >
                <option value="">Any Genre</option>
                {availableGenres.map((genre) => (
                  <option key={genre} value={genre}>
                    {genre.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Artist */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Artist
            </label>
            <input
              type="text"
              placeholder="Search by artist name..."
              value={filters.artist || ''}
              onChange={(e) => setFilters({ ...filters, artist: e.target.value || undefined })}
              className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 border border-gray-700 focus:border-green-500 focus:outline-none placeholder-gray-500"
            />
            <p className="text-xs text-gray-500 mt-1">Filter tracks by specific artist</p>
          </div>

          {/* Year Range */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Release Year
            </label>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <input
                  type="number"
                  placeholder="From"
                  min="1900"
                  max={currentYear}
                  value={filters.yearMin || ''}
                  onChange={(e) => setFilters({ ...filters, yearMin: e.target.value ? parseInt(e.target.value) : undefined })}
                  className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 border border-gray-700 focus:border-green-500 focus:outline-none"
                />
              </div>
              <div>
                <input
                  type="number"
                  placeholder="To"
                  min="1900"
                  max={currentYear}
                  value={filters.yearMax || ''}
                  onChange={(e) => setFilters({ ...filters, yearMax: e.target.value ? parseInt(e.target.value) : undefined })}
                  className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 border border-gray-700 focus:border-green-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Popularity Range */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Popularity
            </label>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm text-gray-400 mb-2">
                  <span>Min: {filters.popularityMin || 0}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={filters.popularityMin || 0}
                  onChange={(e) => setFilters({ ...filters, popularityMin: parseInt(e.target.value) })}
                  className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-green-500"
                />
              </div>
              <div>
                <div className="flex justify-between text-sm text-gray-400 mb-2">
                  <span>Max: {filters.popularityMax || 100}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={filters.popularityMax || 100}
                  onChange={(e) => setFilters({ ...filters, popularityMax: parseInt(e.target.value) })}
                  className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-green-500"
                />
              </div>
            </div>
          </div>

          {/* Track Limit */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Tracks to Load
            </label>
            <div className="flex items-center gap-4">
              <input
                type="range"
                min="10"
                max="50"
                step="5"
                value={filters.limit || 10}
                onChange={(e) => setFilters({ ...filters, limit: parseInt(e.target.value) })}
                className="flex-1 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-green-500"
              />
              <span className="text-white font-medium w-12 text-center">{filters.limit || 10}</span>
            </div>
            <p className="text-xs text-gray-500 mt-1">Number of tracks to fetch per load</p>
          </div>

          {/* Market/Region */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Market/Region
            </label>
            <select
              value={filters.market || 'US'}
              onChange={(e) => setFilters({ ...filters, market: e.target.value })}
              className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 border border-gray-700 focus:border-green-500 focus:outline-none"
            >
              <option value="US">United States</option>
              <option value="GB">United Kingdom</option>
              <option value="CA">Canada</option>
              <option value="AU">Australia</option>
              <option value="DE">Germany</option>
              <option value="FR">France</option>
              <option value="ES">Spain</option>
              <option value="IT">Italy</option>
              <option value="NL">Netherlands</option>
              <option value="SE">Sweden</option>
              <option value="NO">Norway</option>
              <option value="DK">Denmark</option>
              <option value="FI">Finland</option>
              <option value="BR">Brazil</option>
              <option value="MX">Mexico</option>
              <option value="AR">Argentina</option>
              <option value="CL">Chile</option>
              <option value="JP">Japan</option>
              <option value="KR">South Korea</option>
              <option value="IN">India</option>
              <option value="PL">Poland</option>
              <option value="PT">Portugal</option>
              <option value="IE">Ireland</option>
              <option value="NZ">New Zealand</option>
            </select>
            <p className="text-xs text-gray-500 mt-1">Region for music availability and charts</p>
          </div>

          {/* Preview Only */}
          <div>
            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <span className="block text-sm font-medium text-gray-300">Preview Available Only</span>
                <p className="text-xs text-gray-500 mt-1">Only show tracks with 30-second preview</p>
              </div>
              <div className="relative inline-block w-12 h-6">
                <input
                  type="checkbox"
                  checked={filters.previewOnly || false}
                  onChange={(e) => setFilters({ ...filters, previewOnly: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-12 h-6 bg-gray-700 rounded-full peer peer-checked:bg-green-500 transition-colors"></div>
                <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-6"></div>
              </div>
            </label>
          </div>
        </div>

        {/* Actions */}
        <div className="p-6 border-t border-gray-800 flex gap-3">
          <button
            onClick={handleReset}
            className="flex-1 px-6 py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-lg font-medium transition-colors"
          >
            Reset
          </button>
          <button
            onClick={handleApply}
            className="flex-1 px-6 py-3 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium transition-colors"
          >
            Apply Filters
          </button>
        </div>
      </div>
    </div>
  );
}
