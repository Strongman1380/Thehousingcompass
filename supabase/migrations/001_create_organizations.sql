-- Migration: Create organizations table
-- Nebraska Housing Navigation Platform

-- Organization types enum
CREATE TYPE organization_type AS ENUM (
  'PHA',           -- Public Housing Authority
  'Nonprofit',     -- Nonprofit organization
  'Developer',     -- Housing developer
  'PropertyManager', -- Property management company
  'Landlord',      -- Individual landlord
  'Government'     -- Government agency (non-PHA)
);

-- Organizations table
CREATE TABLE organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Basic info
  name TEXT NOT NULL,
  type organization_type NOT NULL,
  description TEXT,

  -- Contact info
  address TEXT,
  city TEXT,
  state TEXT DEFAULT 'NE',
  zip_code TEXT,
  phone TEXT,
  email TEXT,
  website_url TEXT,

  -- Service area (Nebraska counties served)
  service_area_counties TEXT[] DEFAULT '{}',
  service_area_cities TEXT[] DEFAULT '{}',
  statewide BOOLEAN DEFAULT FALSE,

  -- PHA-specific fields
  pha_code TEXT,                    -- HUD PHA code (e.g., NE001)
  formal_name TEXT,                 -- Official HUD registered name

  -- Source tracking
  source_attribution TEXT,          -- Where this data came from
  source_url TEXT,                  -- URL of original source
  hud_org_id TEXT,                  -- HUD organization ID if applicable

  -- Metadata
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_verified_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT TRUE
);

-- Indexes for common queries
CREATE INDEX idx_organizations_type ON organizations(type);
CREATE INDEX idx_organizations_city ON organizations(city);
CREATE INDEX idx_organizations_pha_code ON organizations(pha_code) WHERE pha_code IS NOT NULL;
CREATE INDEX idx_organizations_service_area ON organizations USING GIN(service_area_counties);
CREATE INDEX idx_organizations_name_search ON organizations USING GIN(to_tsvector('english', name || ' ' || COALESCE(description, '')));

-- Updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_organizations_updated_at
  BEFORE UPDATE ON organizations
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Comments
COMMENT ON TABLE organizations IS 'Directory of housing-related organizations in Nebraska';
COMMENT ON COLUMN organizations.service_area_counties IS 'Array of Nebraska county names this org serves';
COMMENT ON COLUMN organizations.pha_code IS 'HUD-assigned PHA code for Public Housing Authorities';
