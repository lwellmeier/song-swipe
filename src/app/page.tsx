import Link from 'next/link';
import { Music, Zap, ListMusic, TrendingUp, Headphones } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-gray-900 to-green-900 text-white">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="flex flex-col items-center justify-center min-h-[70vh] text-center">
          <div className="mb-8 flex items-center gap-3">
            <Headphones className="w-16 h-16 text-green-500" />
            <h1 className="text-6xl md:text-7xl font-bold">
              Song<span className="text-green-500">Swipe</span>
            </h1>
          </div>
          
          <p className="text-2xl md:text-3xl text-gray-300 mb-4">
            Find & Explore New Music
          </p>
          
          <p className="text-lg text-gray-400 mb-12 max-w-2xl">
            Discover your next favorite song with Tinder-style swiping. 
            Connect to Spotify and start exploring music tailored to your taste.
          </p>

          <Link
            href="/api/auth/login"
            className="bg-green-500 hover:bg-green-600 text-white px-12 py-4 rounded-full text-xl font-semibold transition-all transform hover:scale-105 shadow-2xl"
          >
            Connect with Spotify
          </Link>

          <p className="text-sm text-gray-500 mt-4">
            No account yet? Sign in with Spotify to get started
          </p>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mt-16 max-w-5xl mx-auto">
          <div className="bg-gray-800/50 backdrop-blur rounded-2xl p-6 text-center">
            <Zap className="w-12 h-12 text-green-500 mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">Swipe to Discover</h3>
            <p className="text-gray-400">
              Swipe right on songs you love, left on ones you don't. It's that simple.
            </p>
          </div>

          <div className="bg-gray-800/50 backdrop-blur rounded-2xl p-6 text-center">
            <ListMusic className="w-12 h-12 text-green-500 mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">Auto-Playlists</h3>
            <p className="text-gray-400">
              Liked songs are automatically added to your custom Spotify playlist.
            </p>
          </div>

          <div className="bg-gray-800/50 backdrop-blur rounded-2xl p-6 text-center">
            <TrendingUp className="w-12 h-12 text-green-500 mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">Smart Filters</h3>
            <p className="text-gray-400">
              Filter by genre, year, popularity, and more to find exactly what you're looking for.
            </p>
          </div>
        </div>

        {/* How It Works */}
        <div className="mt-24 max-w-4xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-12">How It Works</h2>
          <div className="space-y-8">
            <div className="flex items-start gap-4">
              <div className="bg-green-500 rounded-full w-12 h-12 flex items-center justify-center font-bold text-xl flex-shrink-0">
                1
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">Connect Your Spotify Account</h3>
                <p className="text-gray-400">
                  Securely link your Spotify account to start discovering music based on your taste.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="bg-green-500 rounded-full w-12 h-12 flex items-center justify-center font-bold text-xl flex-shrink-0">
                2
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">Apply Filters (Optional)</h3>
                <p className="text-gray-400">
                  Customize your discovery with filters like genre, release year, or popularity.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="bg-green-500 rounded-full w-12 h-12 flex items-center justify-center font-bold text-xl flex-shrink-0">
                3
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">Swipe Through Songs</h3>
                <p className="text-gray-400">
                  Preview songs and swipe right to add them to your playlist, or left to skip.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="bg-green-500 rounded-full w-12 h-12 flex items-center justify-center font-bold text-xl flex-shrink-0">
                4
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">Build Your Perfect Playlist</h3>
                <p className="text-gray-400">
                  All your liked songs are saved to your Spotify playlist and swipe history.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-800 mt-24 py-8">
        <div className="container mx-auto px-4 text-center text-gray-500">
          <p>Made with ❤️ for music lovers</p>
        </div>
      </footer>
    </div>
  );
}
