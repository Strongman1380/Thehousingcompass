import { createClient } from '@supabase/supabase-js'
import type {
  Organization,
  Program,
  Property,
  Source,
  ListingSignal,
  CrawlLog,
  NebraskaCounty,
} from './types'

// Database types for Supabase client
export interface Database {
  public: {
    Tables: {
      organizations: {
        Row: Organization
        Insert: Omit<Organization, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Organization, 'id' | 'created_at' | 'updated_at'>>
      }
      programs: {
        Row: Program
        Insert: Omit<Program, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Program, 'id' | 'created_at' | 'updated_at'>>
      }
      properties: {
        Row: Property
        Insert: Omit<Property, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Property, 'id' | 'created_at' | 'updated_at'>>
      }
      sources: {
        Row: Source
        Insert: Omit<Source, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Source, 'id' | 'created_at' | 'updated_at'>>
      }
      listing_signals: {
        Row: ListingSignal
        Insert: Omit<ListingSignal, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<ListingSignal, 'id' | 'created_at' | 'updated_at'>>
      }
      crawl_logs: {
        Row: CrawlLog
        Insert: Omit<CrawlLog, 'id' | 'created_at'>
        Update: Partial<Omit<CrawlLog, 'id' | 'created_at'>>
      }
      nebraska_counties: {
        Row: NebraskaCounty
        Insert: Omit<NebraskaCounty, 'id'>
        Update: Partial<Omit<NebraskaCounty, 'id'>>
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: {
      organization_type: Organization['type']
      program_category: Program['category']
      eligibility_tag: Program['eligibility_tags'][number]
      signal_type: ListingSignal['signal_type']
      source_type: Source['source_type']
      source_status: Source['status']
      crawl_status: CrawlLog['status']
    }
  }
}

// Environment variables - these should be set in .env file
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string

// Validate environment variables
if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    'Supabase environment variables not set. Using mock data mode.',
    '\nSet VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env file.'
  )
}

// Create Supabase client
export const supabase = supabaseUrl && supabaseAnonKey
  ? createClient<Database>(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null

// Helper to check if Supabase is configured
export const isSupabaseConfigured = (): boolean => {
  return supabase !== null
}

// Export types for convenience
export type { Database }
