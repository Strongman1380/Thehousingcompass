-- Migration: Create properties table
-- Nebraska Housing Navigation Platform

-- Properties table - specific housing developments/buildings
CREATE TABLE properties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Relationship (owner/manager)
  org_id UUID REFERENCES organizations(id) ON DELETE SET NULL,

  -- Basic info
  name TEXT NOT NULL,
  description TEXT,

  -- Location
  address TEXT,
  address_normalized TEXT,            -- Standardized address for dedup
  city TEXT,
  state TEXT DEFAULT 'NE',
  zip_code TEXT,
  county TEXT,
  lat DECIMAL(10, 7),
  lng DECIMAL(10, 7),

  -- Property details
  total_units INTEGER,
  property_type TEXT,                 -- 'apartment', 'house', 'townhouse', 'mobile_home'
  year_built INTEGER,

  -- Subsidy/affordability info
  subsidy_tags TEXT[] DEFAULT '{}',   -- 'section_8', 'lihtc', 'public_housing', 'usda_rd', 'home'
  voucher_friendly BOOLEAN,           -- Accepts Housing Choice Vouchers
  income_restricted BOOLEAN,
  ami_limit TEXT,                     -- e.g., '60% AMI', '50% AMI'

  -- Contact for property
  contact_phone TEXT,
  contact_email TEXT,
  website_url TEXT,
  application_url TEXT,

  -- HUD/government IDs
  hud_property_id TEXT,
  lihtc_id TEXT,

  -- Source tracking
  source_attribution TEXT,
  source_url TEXT,

  -- Metadata
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_verified_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT TRUE
);

-- Indexes
CREATE INDEX idx_properties_org_id ON properties(org_id);
CREATE INDEX idx_properties_city ON properties(city);
CREATE INDEX idx_properties_county ON properties(county);
CREATE INDEX idx_properties_location ON properties(lat, lng) WHERE lat IS NOT NULL AND lng IS NOT NULL;
CREATE INDEX idx_properties_subsidy ON properties USING GIN(subsidy_tags);
CREATE INDEX idx_properties_voucher ON properties(voucher_friendly) WHERE voucher_friendly = TRUE;
CREATE INDEX idx_properties_address_normalized ON properties(address_normalized);
CREATE INDEX idx_properties_name_search ON properties USING GIN(to_tsvector('english', name || ' ' || COALESCE(address, '')));

-- Updated_at trigger
CREATE TRIGGER update_properties_updated_at
  BEFORE UPDATE ON properties
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Comments
COMMENT ON TABLE properties IS 'Individual housing properties/developments in Nebraska';
COMMENT ON COLUMN properties.address_normalized IS 'Standardized address for deduplication matching';
COMMENT ON COLUMN properties.subsidy_tags IS 'Array of subsidy program tags (section_8, lihtc, etc.)';
COMMENT ON COLUMN properties.voucher_friendly IS 'Whether property accepts Housing Choice Vouchers';
