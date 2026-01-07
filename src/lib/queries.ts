import { supabase, isSupabaseConfigured } from './supabase'
import type {
  Organization,
  Program,
  Property,
  ListingSignal,
  NebraskaCounty,
  ResourceSearchFilters,
  SignalSearchFilters,
  PHASearchFilters,
  PaginatedResponse,
} from './types'

// Default page size
const DEFAULT_PAGE_SIZE = 20

// ============================================
// ORGANIZATION QUERIES
// ============================================

export async function searchOrganizations(
  filters: ResourceSearchFilters,
  page = 1,
  pageSize = DEFAULT_PAGE_SIZE
): Promise<PaginatedResponse<Organization>> {
  if (!isSupabaseConfigured() || !supabase) {
    return { data: [], total: 0, page, pageSize, hasMore: false }
  }

  let query = supabase
    .from('organizations')
    .select('*', { count: 'exact' })
    .eq('is_active', true)

  // Full-text search
  if (filters.query) {
    query = query.textSearch('search_vector', filters.query, {
      type: 'websearch',
      config: 'english',
    })
  }

  // County filter
  if (filters.county) {
    query = query.or(`service_area_counties.cs.{${filters.county}},statewide.eq.true`)
  }

  // City filter
  if (filters.city) {
    query = query.or(`city.ilike.%${filters.city}%,service_area_cities.cs.{${filters.city}}`)
  }

  // Organization type filter
  if (filters.organization_types?.length) {
    query = query.in('type', filters.organization_types)
  }

  // Statewide only
  if (filters.statewide_only) {
    query = query.eq('statewide', true)
  }

  // Pagination
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1
  query = query.range(from, to).order('name')

  const { data, error, count } = await query

  if (error) {
    console.error('Error searching organizations:', error)
    throw error
  }

  return {
    data: data || [],
    total: count || 0,
    page,
    pageSize,
    hasMore: (count || 0) > page * pageSize,
  }
}

export async function getOrganizationById(id: string): Promise<Organization | null> {
  if (!isSupabaseConfigured() || !supabase) {
    return null
  }

  const { data, error } = await supabase
    .from('organizations')
    .select('*')
    .eq('id', id)
    .eq('is_active', true)
    .single()

  if (error) {
    console.error('Error fetching organization:', error)
    return null
  }

  return data
}

// ============================================
// PHA QUERIES
// ============================================

export async function getPHAs(
  filters: PHASearchFilters = {},
  page = 1,
  pageSize = DEFAULT_PAGE_SIZE
): Promise<PaginatedResponse<Organization>> {
  if (!isSupabaseConfigured() || !supabase) {
    return { data: [], total: 0, page, pageSize, hasMore: false }
  }

  let query = supabase
    .from('organizations')
    .select('*', { count: 'exact' })
    .eq('type', 'PHA')
    .eq('is_active', true)

  // Search by query
  if (filters.query) {
    query = query.or(
      `name.ilike.%${filters.query}%,formal_name.ilike.%${filters.query}%,city.ilike.%${filters.query}%`
    )
  }

  // County filter
  if (filters.county) {
    query = query.or(`service_area_counties.cs.{${filters.county}},statewide.eq.true`)
  }

  // City filter
  if (filters.city) {
    query = query.ilike('city', `%${filters.city}%`)
  }

  // Pagination
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1
  query = query.range(from, to).order('city').order('name')

  const { data, error, count } = await query

  if (error) {
    console.error('Error fetching PHAs:', error)
    throw error
  }

  return {
    data: data || [],
    total: count || 0,
    page,
    pageSize,
    hasMore: (count || 0) > page * pageSize,
  }
}

export async function getAllPHAs(): Promise<Organization[]> {
  if (!isSupabaseConfigured() || !supabase) {
    return []
  }

  const { data, error } = await supabase
    .from('organizations')
    .select('*')
    .eq('type', 'PHA')
    .eq('is_active', true)
    .order('city')
    .order('name')

  if (error) {
    console.error('Error fetching all PHAs:', error)
    return []
  }

  return data || []
}

// ============================================
// PROGRAM QUERIES
// ============================================

export async function searchPrograms(
  filters: ResourceSearchFilters,
  page = 1,
  pageSize = DEFAULT_PAGE_SIZE
): Promise<PaginatedResponse<Program>> {
  if (!isSupabaseConfigured() || !supabase) {
    return { data: [], total: 0, page, pageSize, hasMore: false }
  }

  let query = supabase
    .from('programs')
    .select('*, organization:organizations(*)', { count: 'exact' })
    .eq('is_active', true)

  // Full-text search
  if (filters.query) {
    query = query.textSearch('search_vector', filters.query, {
      type: 'websearch',
      config: 'english',
    })
  }

  // Category filter
  if (filters.categories?.length) {
    query = query.in('category', filters.categories)
  }

  // Eligibility tags filter (any match)
  if (filters.eligibility_tags?.length) {
    query = query.overlaps('eligibility_tags', filters.eligibility_tags)
  }

  // County filter
  if (filters.county) {
    query = query.or(`counties_served.cs.{${filters.county}},statewide.eq.true`)
  }

  // City filter
  if (filters.city) {
    query = query.or(`cities_served.cs.{${filters.city}}`)
  }

  // Waitlist open filter
  if (filters.has_waitlist_open) {
    query = query.eq('waitlist_status', 'open')
  }

  // Pagination
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1
  query = query.range(from, to).order('name')

  const { data, error, count } = await query

  if (error) {
    console.error('Error searching programs:', error)
    throw error
  }

  return {
    data: data || [],
    total: count || 0,
    page,
    pageSize,
    hasMore: (count || 0) > page * pageSize,
  }
}

export async function getProgramById(id: string): Promise<Program | null> {
  if (!isSupabaseConfigured() || !supabase) {
    return null
  }

  const { data, error } = await supabase
    .from('programs')
    .select('*, organization:organizations(*)')
    .eq('id', id)
    .eq('is_active', true)
    .single()

  if (error) {
    console.error('Error fetching program:', error)
    return null
  }

  return data
}

export async function getProgramsByOrganization(orgId: string): Promise<Program[]> {
  if (!isSupabaseConfigured() || !supabase) {
    return []
  }

  const { data, error } = await supabase
    .from('programs')
    .select('*')
    .eq('org_id', orgId)
    .eq('is_active', true)
    .order('name')

  if (error) {
    console.error('Error fetching programs by organization:', error)
    return []
  }

  return data || []
}

// ============================================
// PROPERTY QUERIES
// ============================================

export async function searchProperties(
  filters: {
    city?: string
    county?: string
    voucher_friendly?: boolean
    subsidy_tags?: string[]
    query?: string
  },
  page = 1,
  pageSize = DEFAULT_PAGE_SIZE
): Promise<PaginatedResponse<Property>> {
  if (!isSupabaseConfigured() || !supabase) {
    return { data: [], total: 0, page, pageSize, hasMore: false }
  }

  let query = supabase
    .from('properties')
    .select('*, organization:organizations(*)', { count: 'exact' })
    .eq('is_active', true)

  // Search query
  if (filters.query) {
    query = query.textSearch('search_vector', filters.query, {
      type: 'websearch',
      config: 'english',
    })
  }

  // City filter
  if (filters.city) {
    query = query.ilike('city', `%${filters.city}%`)
  }

  // County filter
  if (filters.county) {
    query = query.eq('county', filters.county)
  }

  // Voucher friendly filter
  if (filters.voucher_friendly !== undefined) {
    query = query.eq('voucher_friendly', filters.voucher_friendly)
  }

  // Subsidy tags filter
  if (filters.subsidy_tags?.length) {
    query = query.overlaps('subsidy_tags', filters.subsidy_tags)
  }

  // Pagination
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1
  query = query.range(from, to).order('city').order('name')

  const { data, error, count } = await query

  if (error) {
    console.error('Error searching properties:', error)
    throw error
  }

  return {
    data: data || [],
    total: count || 0,
    page,
    pageSize,
    hasMore: (count || 0) > page * pageSize,
  }
}

// ============================================
// LISTING SIGNAL QUERIES
// ============================================

export async function getListingSignals(
  filters: SignalSearchFilters,
  page = 1,
  pageSize = DEFAULT_PAGE_SIZE
): Promise<PaginatedResponse<ListingSignal>> {
  if (!isSupabaseConfigured() || !supabase) {
    return { data: [], total: 0, page, pageSize, hasMore: false }
  }

  let query = supabase
    .from('listing_signals')
    .select('*, source:sources(*), property:properties(*)', { count: 'exact' })
    .eq('is_active', true)

  // Signal type filter
  if (filters.signal_types?.length) {
    query = query.in('signal_type', filters.signal_types)
  }

  // City filter
  if (filters.city) {
    query = query.ilike('city', `%${filters.city}%`)
  }

  // Minimum confidence filter
  if (filters.min_confidence !== undefined) {
    query = query.gte('confidence_score', filters.min_confidence)
  }

  // Bedroom filters
  if (filters.beds_min !== undefined) {
    query = query.gte('beds', filters.beds_min)
  }
  if (filters.beds_max !== undefined) {
    query = query.lte('beds', filters.beds_max)
  }

  // Max rent filter
  if (filters.rent_max !== undefined) {
    query = query.lte('rent', filters.rent_max)
  }

  // Days since seen filter
  if (filters.days_since_seen !== undefined) {
    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - filters.days_since_seen)
    query = query.gte('last_seen_at', cutoffDate.toISOString())
  }

  // Pagination
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1
  query = query.range(from, to).order('last_seen_at', { ascending: false })

  const { data, error, count } = await query

  if (error) {
    console.error('Error fetching listing signals:', error)
    throw error
  }

  return {
    data: data || [],
    total: count || 0,
    page,
    pageSize,
    hasMore: (count || 0) > page * pageSize,
  }
}

export async function getRecentSignals(limit = 10): Promise<ListingSignal[]> {
  if (!isSupabaseConfigured() || !supabase) {
    return []
  }

  const { data, error } = await supabase
    .from('listing_signals')
    .select('*, source:sources(*)')
    .eq('is_active', true)
    .order('first_seen_at', { ascending: false })
    .limit(limit)

  if (error) {
    console.error('Error fetching recent signals:', error)
    return []
  }

  return data || []
}

// ============================================
// COUNTY QUERIES
// ============================================

export async function getNebraskaCounties(): Promise<NebraskaCounty[]> {
  if (!isSupabaseConfigured() || !supabase) {
    return []
  }

  const { data, error } = await supabase
    .from('nebraska_counties')
    .select('*')
    .order('name')

  if (error) {
    console.error('Error fetching counties:', error)
    return []
  }

  return data || []
}

// ============================================
// AGGREGATION QUERIES
// ============================================

export async function getResourceCounts(): Promise<{
  organizations: number
  programs: number
  properties: number
  signals: number
  phas: number
}> {
  if (!isSupabaseConfigured() || !supabase) {
    return { organizations: 0, programs: 0, properties: 0, signals: 0, phas: 0 }
  }

  const [orgs, programs, properties, signals, phas] = await Promise.all([
    supabase.from('organizations').select('id', { count: 'exact', head: true }).eq('is_active', true),
    supabase.from('programs').select('id', { count: 'exact', head: true }).eq('is_active', true),
    supabase.from('properties').select('id', { count: 'exact', head: true }).eq('is_active', true),
    supabase.from('listing_signals').select('id', { count: 'exact', head: true }).eq('is_active', true),
    supabase.from('organizations').select('id', { count: 'exact', head: true }).eq('type', 'PHA').eq('is_active', true),
  ])

  return {
    organizations: orgs.count || 0,
    programs: programs.count || 0,
    properties: properties.count || 0,
    signals: signals.count || 0,
    phas: phas.count || 0,
  }
}

// ============================================
// COMBINED SEARCH (for main search page)
// ============================================

export interface CombinedSearchResult {
  organizations: Organization[]
  programs: Program[]
  signals: ListingSignal[]
  totalOrganizations: number
  totalPrograms: number
  totalSignals: number
}

export async function combinedSearch(
  filters: ResourceSearchFilters,
  signalFilters: SignalSearchFilters = {}
): Promise<CombinedSearchResult> {
  const [orgsResult, programsResult, signalsResult] = await Promise.all([
    searchOrganizations(filters, 1, 5),
    searchPrograms(filters, 1, 10),
    getListingSignals({ ...signalFilters, city: filters.city }, 1, 5),
  ])

  return {
    organizations: orgsResult.data,
    programs: programsResult.data,
    signals: signalsResult.data,
    totalOrganizations: orgsResult.total,
    totalPrograms: programsResult.total,
    totalSignals: signalsResult.total,
  }
}
