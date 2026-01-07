-- Migration: Create programs table
-- Nebraska Housing Navigation Platform

-- Program category enum
CREATE TYPE program_category AS ENUM (
  'shelter',              -- Emergency shelter
  'transitional',         -- Transitional housing
  'supportive',           -- Permanent supportive housing
  'rental_assistance',    -- Rent subsidies, emergency rental assistance
  'deposit_help',         -- Security deposit assistance
  'public_housing',       -- Public housing units
  'voucher',              -- Housing Choice Vouchers (Section 8)
  'homeownership',        -- Homeownership programs
  'utility_assistance',   -- Utility payment help
  'case_management',      -- Housing-focused case management
  'legal_services',       -- Housing legal aid
  'other'
);

-- Eligibility tags for filtering
CREATE TYPE eligibility_tag AS ENUM (
  'homeless',             -- Currently experiencing homelessness
  'at_risk_homeless',     -- At risk of homelessness
  'domestic_violence',    -- DV survivors
  'reentry',              -- Justice-involved individuals
  'disability',           -- Persons with disabilities
  'veteran',              -- Veterans
  'youth',                -- Youth aging out of foster care / young adults
  'elderly',              -- Seniors
  'families',             -- Families with children
  'single_adults',        -- Single adults
  'mental_health',        -- Mental health conditions
  'substance_use',        -- Substance use recovery
  'hiv_aids',             -- Persons living with HIV/AIDS
  'low_income',           -- Low income qualification
  'very_low_income',      -- Very low income (30% AMI)
  'extremely_low_income'  -- Extremely low income (0-30% AMI)
);

-- Programs table
CREATE TABLE programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Relationship
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,

  -- Basic info
  name TEXT NOT NULL,
  description TEXT,
  category program_category NOT NULL,

  -- Eligibility
  eligibility_tags eligibility_tag[] DEFAULT '{}',
  eligibility_description TEXT,       -- Human-readable eligibility details
  income_limits TEXT,                 -- Income limit description

  -- Intake/application
  intake_requirements TEXT[],         -- Documents/steps needed
  how_to_apply TEXT,                  -- Application process description
  application_url TEXT,
  intake_phone TEXT,
  intake_email TEXT,

  -- Service area
  counties_served TEXT[] DEFAULT '{}',
  cities_served TEXT[] DEFAULT '{}',
  statewide BOOLEAN DEFAULT FALSE,

  -- Capacity/availability (informational, not real-time)
  has_waitlist BOOLEAN,
  waitlist_status TEXT,               -- 'open', 'closed', 'unknown', 'call'
  estimated_wait_time TEXT,

  -- Source tracking
  source_url TEXT,
  source_attribution TEXT,

  -- Metadata
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_verified_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT TRUE
);

-- Indexes
CREATE INDEX idx_programs_org_id ON programs(org_id);
CREATE INDEX idx_programs_category ON programs(category);
CREATE INDEX idx_programs_eligibility ON programs USING GIN(eligibility_tags);
CREATE INDEX idx_programs_counties ON programs USING GIN(counties_served);
CREATE INDEX idx_programs_name_search ON programs USING GIN(to_tsvector('english', name || ' ' || COALESCE(description, '')));

-- Updated_at trigger
CREATE TRIGGER update_programs_updated_at
  BEFORE UPDATE ON programs
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Comments
COMMENT ON TABLE programs IS 'Housing programs and services offered by organizations';
COMMENT ON COLUMN programs.eligibility_tags IS 'Array of population/eligibility tags for filtering';
COMMENT ON COLUMN programs.intake_requirements IS 'Array of documents or steps required for intake';
