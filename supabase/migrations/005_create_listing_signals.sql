-- Migration: Create listing_signals table
-- Nebraska Housing Navigation Platform

-- Signal types
CREATE TYPE signal_type AS ENUM (
  'vacancy',              -- Available unit for rent
  'waitlist_open',        -- Waitlist is accepting applications
  'waitlist_closed',      -- Waitlist is closed
  'application_window',   -- Limited-time application period
  'call_for_availability' -- Must call to check availability
);

-- Listing signals table - extracted availability information
CREATE TABLE listing_signals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Relationships
  source_id UUID NOT NULL REFERENCES sources(id) ON DELETE CASCADE,
  property_id UUID REFERENCES properties(id) ON DELETE SET NULL,
  org_id UUID REFERENCES organizations(id) ON DELETE SET NULL,

  -- Signal classification
  signal_type signal_type NOT NULL,

  -- Content
  title TEXT,
  content_excerpt TEXT,               -- Snippet of original content

  -- Unit details (for vacancy signals)
  beds INTEGER,
  baths DECIMAL(3, 1),
  rent DECIMAL(10, 2),
  rent_text TEXT,                     -- Original rent text (for ranges, income-based)
  unit_type TEXT,                     -- '1BR', '2BR', 'Studio', etc.
  unit_details TEXT,
  square_feet INTEGER,

  -- Availability info
  availability_text TEXT,             -- Original availability text
  available_date DATE,
  application_deadline DATE,

  -- Contact info extracted
  contact_phone TEXT,
  contact_email TEXT,
  apply_url TEXT,

  -- Location (if not linked to property)
  address TEXT,
  city TEXT,
  zip_code TEXT,

  -- Source tracking
  source_url TEXT NOT NULL,           -- Exact URL where found

  -- Timestamps
  first_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_checked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- Deduplication
  raw_hash TEXT NOT NULL,             -- Hash for dedup (address+beds+rent+org+signal_type+url+title)

  -- Quality/confidence
  confidence_score DECIMAL(3, 2) DEFAULT 0.50,  -- 0.00 to 1.00
  is_verified BOOLEAN DEFAULT FALSE,
  verified_by TEXT,
  verified_at TIMESTAMPTZ,

  -- Raw data storage
  raw_html_snippet TEXT,              -- Original HTML for auditing
  extracted_data JSONB DEFAULT '{}',  -- Full extracted data

  -- Status
  is_active BOOLEAN DEFAULT TRUE,
  marked_stale_at TIMESTAMPTZ,

  -- Metadata
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_listing_signals_source_id ON listing_signals(source_id);
CREATE INDEX idx_listing_signals_property_id ON listing_signals(property_id) WHERE property_id IS NOT NULL;
CREATE INDEX idx_listing_signals_org_id ON listing_signals(org_id) WHERE org_id IS NOT NULL;
CREATE INDEX idx_listing_signals_type ON listing_signals(signal_type);
CREATE INDEX idx_listing_signals_city ON listing_signals(city);
CREATE INDEX idx_listing_signals_beds ON listing_signals(beds) WHERE beds IS NOT NULL;
CREATE INDEX idx_listing_signals_rent ON listing_signals(rent) WHERE rent IS NOT NULL;
CREATE INDEX idx_listing_signals_raw_hash ON listing_signals(raw_hash);
CREATE INDEX idx_listing_signals_active ON listing_signals(is_active) WHERE is_active = TRUE;
CREATE INDEX idx_listing_signals_first_seen ON listing_signals(first_seen_at);
CREATE INDEX idx_listing_signals_last_seen ON listing_signals(last_seen_at);
CREATE INDEX idx_listing_signals_confidence ON listing_signals(confidence_score) WHERE is_active = TRUE;

-- Unique constraint on hash to prevent duplicates
CREATE UNIQUE INDEX idx_listing_signals_unique_hash ON listing_signals(raw_hash);

-- Updated_at trigger
CREATE TRIGGER update_listing_signals_updated_at
  BEFORE UPDATE ON listing_signals
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Comments
COMMENT ON TABLE listing_signals IS 'Availability signals extracted from web sources';
COMMENT ON COLUMN listing_signals.raw_hash IS 'Deduplication hash: hash(address+beds+rent+org+signal_type+url+title)';
COMMENT ON COLUMN listing_signals.confidence_score IS 'Confidence in signal accuracy (0.00 to 1.00)';
COMMENT ON COLUMN listing_signals.raw_html_snippet IS 'Original HTML snippet for audit/verification';
