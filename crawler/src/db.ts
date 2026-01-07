/**
 * Database utilities for the crawler worker
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js'
import crypto from 'crypto'

// Types
export interface Source {
  id: string
  org_id?: string
  domain: string
  base_url: string
  name?: string
  source_type: string
  status: string
  crawl_allowed: boolean
  parser_template?: string
  parser_config?: Record<string, unknown>
  robots_txt_allows?: boolean
  robots_checked_at?: string
  crawl_frequency_hours: number
  last_crawl_at?: string
  next_crawl_at?: string
  consecutive_failures: number
  last_success_at?: string
  last_error?: string
}

export interface ListingSignalInsert {
  source_id: string
  property_id?: string
  org_id?: string
  signal_type: string
  title?: string
  content_excerpt?: string
  beds?: number
  baths?: number
  rent?: number
  rent_text?: string
  unit_type?: string
  unit_details?: string
  square_feet?: number
  availability_text?: string
  available_date?: string
  contact_phone?: string
  contact_email?: string
  apply_url?: string
  address?: string
  city?: string
  zip_code?: string
  source_url: string
  raw_hash: string
  confidence_score: number
  raw_html_snippet?: string
  extracted_data?: Record<string, unknown>
}

export interface CrawlLogInsert {
  source_id: string
  status: string
  items_found?: number
  items_new?: number
  items_updated?: number
  items_unchanged?: number
  error_message?: string
  http_status?: number
  response_size_bytes?: number
  user_agent?: string
}

// Environment
const SUPABASE_URL = process.env.SUPABASE_URL
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY

let supabaseClient: SupabaseClient | null = null

export function createSupabaseClient(): SupabaseClient | null {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    return null
  }

  if (!supabaseClient) {
    supabaseClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })
  }

  return supabaseClient
}

/**
 * Get all approved sources that are due for crawling
 */
export async function getApprovedSources(): Promise<Source[]> {
  const supabase = createSupabaseClient()
  if (!supabase) return []

  const now = new Date().toISOString()

  const { data, error } = await supabase
    .from('sources')
    .select('*')
    .eq('status', 'approved')
    .eq('crawl_allowed', true)
    .or(`next_crawl_at.is.null,next_crawl_at.lte.${now}`)
    .order('last_crawl_at', { ascending: true, nullsFirst: true })

  if (error) {
    console.error('Error fetching sources:', error)
    return []
  }

  return data || []
}

/**
 * Update source status after crawl attempt
 */
export async function updateSourceStatus(
  sourceId: string,
  updates: Partial<Source>
): Promise<void> {
  const supabase = createSupabaseClient()
  if (!supabase) return

  const { error } = await supabase
    .from('sources')
    .update(updates)
    .eq('id', sourceId)

  if (error) {
    console.error('Error updating source status:', error)
  }
}

/**
 * Insert or update a listing signal
 * Returns { isNew: boolean, id: string }
 */
export async function upsertListingSignal(
  signal: ListingSignalInsert
): Promise<{ isNew: boolean; id: string } | null> {
  const supabase = createSupabaseClient()
  if (!supabase) return null

  // Check if signal already exists by hash
  const { data: existing } = await supabase
    .from('listing_signals')
    .select('id, last_seen_at')
    .eq('raw_hash', signal.raw_hash)
    .single()

  if (existing) {
    // Update last_seen_at for existing signal
    const { error } = await supabase
      .from('listing_signals')
      .update({
        last_seen_at: new Date().toISOString(),
        last_checked_at: new Date().toISOString(),
        is_active: true,
      })
      .eq('id', existing.id)

    if (error) {
      console.error('Error updating signal:', error)
      return null
    }

    return { isNew: false, id: existing.id }
  }

  // Insert new signal
  const { data: inserted, error } = await supabase
    .from('listing_signals')
    .insert({
      ...signal,
      first_seen_at: new Date().toISOString(),
      last_seen_at: new Date().toISOString(),
      last_checked_at: new Date().toISOString(),
      is_active: true,
    })
    .select('id')
    .single()

  if (error) {
    console.error('Error inserting signal:', error)
    return null
  }

  return { isNew: true, id: inserted.id }
}

/**
 * Create a crawl log entry
 */
export async function createCrawlLog(log: CrawlLogInsert): Promise<string | null> {
  const supabase = createSupabaseClient()
  if (!supabase) return null

  const { data, error } = await supabase
    .from('crawl_logs')
    .insert({
      ...log,
      started_at: new Date().toISOString(),
    })
    .select('id')
    .single()

  if (error) {
    console.error('Error creating crawl log:', error)
    return null
  }

  return data.id
}

/**
 * Update a crawl log entry
 */
export async function updateCrawlLog(
  logId: string,
  updates: Partial<CrawlLogInsert> & { completed_at?: string; duration_ms?: number }
): Promise<void> {
  const supabase = createSupabaseClient()
  if (!supabase) return

  const { error } = await supabase
    .from('crawl_logs')
    .update(updates)
    .eq('id', logId)

  if (error) {
    console.error('Error updating crawl log:', error)
  }
}

/**
 * Generate a dedup hash for a listing signal
 */
export function generateSignalHash(signal: {
  address?: string
  beds?: number
  rent?: number
  org_id?: string
  signal_type: string
  source_url: string
  title?: string
}): string {
  const normalized = [
    signal.address?.toLowerCase().trim() || '',
    signal.beds?.toString() || '',
    signal.rent?.toString() || '',
    signal.org_id || '',
    signal.signal_type,
    signal.source_url,
    signal.title?.toLowerCase().trim() || '',
  ].join('|')

  return crypto.createHash('sha256').update(normalized).digest('hex').substring(0, 32)
}

/**
 * Mark signals as stale if not seen in recent crawl
 */
export async function markStaleSignals(sourceId: string, cutoffDate: Date): Promise<number> {
  const supabase = createSupabaseClient()
  if (!supabase) return 0

  const { data, error } = await supabase
    .from('listing_signals')
    .update({
      is_active: false,
      marked_stale_at: new Date().toISOString(),
    })
    .eq('source_id', sourceId)
    .eq('is_active', true)
    .lt('last_seen_at', cutoffDate.toISOString())
    .select('id')

  if (error) {
    console.error('Error marking stale signals:', error)
    return 0
  }

  return data?.length || 0
}
