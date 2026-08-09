export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          user_id: string
          spotify_id: string | null
          display_name: string | null
          email: string | null
          profile_image_url: string | null
          playlist_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          spotify_id?: string | null
          display_name?: string | null
          email?: string | null
          profile_image_url?: string | null
          playlist_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          spotify_id?: string | null
          display_name?: string | null
          email?: string | null
          profile_image_url?: string | null
          playlist_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      swipe_history: {
        Row: {
          id: string
          user_id: string
          track_id: string
          track_name: string
          artist_name: string
          album_name: string | null
          album_image_url: string | null
          preview_url: string | null
          swipe_direction: 'left' | 'right'
          release_year: number | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          track_id: string
          track_name: string
          artist_name: string
          album_name?: string | null
          album_image_url?: string | null
          preview_url?: string | null
          swipe_direction: 'left' | 'right'
          release_year?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          track_id?: string
          track_name?: string
          artist_name?: string
          album_name?: string | null
          album_image_url?: string | null
          preview_url?: string | null
          swipe_direction?: 'left' | 'right'
          release_year?: number | null
          created_at?: string
        }
      }
      filter_preferences: {
        Row: {
          id: string
          user_id: string
          genre: string | null
          year_min: number | null
          year_max: number | null
          popularity_min: number | null
          popularity_max: number | null
          limit: number | null
          market: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          genre?: string | null
          year_min?: number | null
          year_max?: number | null
          popularity_min?: number | null
          popularity_max?: number | null
          limit?: number | null
          market?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          genre?: string | null
          year_min?: number | null
          year_max?: number | null
          popularity_min?: number | null
          popularity_max?: number | null
          limit?: number | null
          market?: string | null
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}
