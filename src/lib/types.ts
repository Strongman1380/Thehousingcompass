// ============================================
// LEGACY TYPES (for backwards compatibility)
// ============================================

export type PropertyType = 'apartment' | 'house' | 'room' | 'other'

export type SourceType = 'government' | 'nonprofit' | 'property-management' | 'community'

export interface HousingListing {
  id: string
  title: string
  description?: string
  location: string
  price?: number
  priceRange?: string
  propertyType: PropertyType
  source: string
  sourceType: SourceType
  url: string
  postedDate: string
  distance?: number
  imageUrl?: string
  verified: boolean
}

export interface SearchLocation {
  name: string
  lat?: number
  lng?: number
  radius: number
}

export interface FilterState {
  priceMin: number
  priceMax: number
  propertyTypes: PropertyType[]
  sourceTypes: SourceType[]
  maxAge: number
}

export type SortOption = 'distance' | 'price-low' | 'price-high' | 'date-new' | 'date-old'

export interface ExternalPlatform {
  name: string
  icon: string
  searchUrlTemplate: string
}

// ============================================
// NEBRASKA HOUSING NAVIGATION PLATFORM TYPES
// ============================================

// Organization types matching database enum
export type OrganizationType =
  | 'PHA'
  | 'Nonprofit'
  | 'Developer'
  | 'PropertyManager'
  | 'Landlord'
  | 'Government'

// Program categories matching database enum
export type ProgramCategory =
  | 'shelter'
  | 'transitional'
  | 'supportive'
  | 'rental_assistance'
  | 'deposit_help'
  | 'public_housing'
  | 'voucher'
  | 'homeownership'
  | 'utility_assistance'
  | 'case_management'
  | 'legal_services'
  | 'other'

// Eligibility tags matching database enum
export type EligibilityTag =
  | 'homeless'
  | 'at_risk_homeless'
  | 'domestic_violence'
  | 'reentry'
  | 'disability'
  | 'veteran'
  | 'youth'
  | 'elderly'
  | 'families'
  | 'single_adults'
  | 'mental_health'
  | 'substance_use'
  | 'hiv_aids'
  | 'low_income'
  | 'very_low_income'
  | 'extremely_low_income'

// Signal types matching database enum
export type SignalType =
  | 'vacancy'
  | 'waitlist_open'
  | 'waitlist_closed'
  | 'application_window'
  | 'call_for_availability'

// Source types matching database enum
export type CrawlSourceType =
  | 'vacancy_page'
  | 'announcement'
  | 'directory'
  | 'application_portal'
  | 'property_listing'

// Source status matching database enum
export type SourceStatus =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'link_only'
  | 'paused'

// ============================================
// ENTITY INTERFACES
// ============================================

export interface Organization {
  id: string
  name: string
  type: OrganizationType
  description?: string
  address?: string
  city?: string
  state: string
  zip_code?: string
  phone?: string
  email?: string
  website_url?: string
  service_area_counties: string[]
  service_area_cities: string[]
  statewide: boolean
  pha_code?: string
  formal_name?: string
  source_attribution?: string
  source_url?: string
  hud_org_id?: string
  created_at: string
  updated_at: string
  last_verified_at?: string
  is_active: boolean
}

export interface Program {
  id: string
  org_id: string
  name: string
  description?: string
  category: ProgramCategory
  eligibility_tags: EligibilityTag[]
  eligibility_description?: string
  income_limits?: string
  intake_requirements: string[]
  how_to_apply?: string
  application_url?: string
  intake_phone?: string
  intake_email?: string
  counties_served: string[]
  cities_served: string[]
  statewide: boolean
  has_waitlist?: boolean
  waitlist_status?: string
  estimated_wait_time?: string
  source_url?: string
  source_attribution?: string
  created_at: string
  updated_at: string
  last_verified_at?: string
  is_active: boolean
  // Joined data
  organization?: Organization
}

export interface Property {
  id: string
  org_id?: string
  name: string
  description?: string
  address?: string
  address_normalized?: string
  city?: string
  state: string
  zip_code?: string
  county?: string
  lat?: number
  lng?: number
  total_units?: number
  property_type?: string
  year_built?: number
  subsidy_tags: string[]
  voucher_friendly?: boolean
  income_restricted?: boolean
  ami_limit?: string
  contact_phone?: string
  contact_email?: string
  website_url?: string
  application_url?: string
  hud_property_id?: string
  lihtc_id?: string
  source_attribution?: string
  source_url?: string
  created_at: string
  updated_at: string
  last_verified_at?: string
  is_active: boolean
  // Joined data
  organization?: Organization
}

export interface Source {
  id: string
  org_id?: string
  domain: string
  base_url: string
  name?: string
  source_type: CrawlSourceType
  status: SourceStatus
  crawl_allowed: boolean
  parser_template?: string
  parser_config?: Record<string, unknown>
  robots_txt_allows?: boolean
  robots_checked_at?: string
  terms_checked_at?: string
  terms_notes?: string
  human_approved: boolean
  approved_by?: string
  approved_at?: string
  review_notes?: string
  crawl_frequency_hours: number
  last_crawl_at?: string
  next_crawl_at?: string
  consecutive_failures: number
  last_success_at?: string
  last_error?: string
  created_at: string
  updated_at: string
  // Joined data
  organization?: Organization
}

export interface ListingSignal {
  id: string
  source_id: string
  property_id?: string
  org_id?: string
  signal_type: SignalType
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
  application_deadline?: string
  contact_phone?: string
  contact_email?: string
  apply_url?: string
  address?: string
  city?: string
  zip_code?: string
  source_url: string
  first_seen_at: string
  last_seen_at: string
  last_checked_at: string
  raw_hash: string
  confidence_score: number
  is_verified: boolean
  verified_by?: string
  verified_at?: string
  raw_html_snippet?: string
  extracted_data?: Record<string, unknown>
  is_active: boolean
  marked_stale_at?: string
  created_at: string
  updated_at: string
  // Joined data
  source?: Source
  property?: Property
  organization?: Organization
}

export interface CrawlLog {
  id: string
  source_id: string
  started_at: string
  completed_at?: string
  duration_ms?: number
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled'
  items_found: number
  items_new: number
  items_updated: number
  items_unchanged: number
  error_message?: string
  error_stack?: string
  http_status?: number
  response_size_bytes?: number
  robots_respected: boolean
  rate_limit_respected: boolean
  user_agent?: string
  request_headers?: Record<string, string>
  created_at: string
}

export interface NebraskaCounty {
  id: number
  name: string
  fips_code?: string
  population?: number
  county_seat?: string
}

// ============================================
// SEARCH & FILTER TYPES
// ============================================

export interface ResourceSearchFilters {
  query?: string
  county?: string
  city?: string
  categories?: ProgramCategory[]
  eligibility_tags?: EligibilityTag[]
  organization_types?: OrganizationType[]
  has_waitlist_open?: boolean
  statewide_only?: boolean
}

export interface SignalSearchFilters {
  city?: string
  county?: string
  signal_types?: SignalType[]
  min_confidence?: number
  beds_min?: number
  beds_max?: number
  rent_max?: number
  days_since_seen?: number
}

export interface PHASearchFilters {
  county?: string
  city?: string
  query?: string
}

// ============================================
// GUIDANCE ENGINE TYPES
// ============================================

export type IncomeBand = 'extremely_low' | 'very_low' | 'low' | 'moderate'
export type RiskFactor = 'homeless' | 'dv' | 'reentry' | 'disability' | 'veteran' | 'youth'
export type Immediacy = 'emergency' | 'urgent' | 'stable'

export interface GuidanceInput {
  location: {
    city?: string
    county: string
  }
  householdSize: number
  incomeBand: IncomeBand
  riskFactors: RiskFactor[]
  immediacy: Immediacy
}

export interface GuidanceStep {
  id: string
  title: string
  description: string
  actionType: 'call' | 'visit' | 'apply' | 'document' | 'wait'
  contactInfo?: {
    phone?: string
    email?: string
    address?: string
    url?: string
  }
  priority: number
}

export interface GuidanceOutput {
  rankedPrograms: Program[]
  documentChecklist: string[]
  nextSteps: GuidanceStep[]
  contactScripts: {
    context: string
    script: string
  }[]
  disclaimers: string[]
}

// ============================================
// API RESPONSE TYPES
// ============================================

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  hasMore: boolean
}

export interface ApiError {
  code: string
  message: string
  details?: Record<string, unknown>
}
