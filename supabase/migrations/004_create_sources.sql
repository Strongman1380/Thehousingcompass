-- Migration: Create sources table
-- Nebraska Housing Navigation Platform

-- Source types for crawling
CREATE TYPE source_type AS ENUM (
  'vacancy_page',         -- Page listing available units
  'announcement',         -- News/announcements about waitlists, openings
  'directory',            -- Directory of organizations/programs
  'application_portal',   -- Application/intake portal
  'property_listing'      -- Property detail page
);

-- Source approval status
CREATE TYPE source_status AS ENUM (
  'pending',              -- Awaiting human review
  'approved',             -- Approved for crawling
  'rejected',             -- Rejected (ToS issues, etc.)
  'link_only',            -- Only link out, do not crawl content
  'paused'                -- Temporarily paused
);

-- Parser template types
CREATE TYPE parser_template AS ENUM (
  'vacancy_page',
  'announcement_page',
  'directory_page',
  'generic'
);

-- Sources table - websites/pages to crawl or link to
CREATE TABLE sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Relationship to organization (optional)
  org_id UUID REFERENCES organizations(id) ON DELETE SET NULL,

  -- URL info
  domain TEXT NOT NULL,               -- e.g., 'omahahousing.org'
  base_url TEXT NOT NULL,             -- Full URL to crawl/monitor
  name TEXT,                          -- Human-friendly name

  -- Source classification
  source_type source_type NOT NULL,

  -- Crawl permissions
  status source_status NOT NULL DEFAULT 'pending',
  crawl_allowed BOOLEAN DEFAULT FALSE,

  -- Parser configuration
  parser_template parser_template DEFAULT 'generic',
  parser_config JSONB DEFAULT '{}',   -- Custom parser settings

  -- Compliance tracking
  robots_txt_allows BOOLEAN,
  robots_checked_at TIMESTAMPTZ,
  terms_checked_at TIMESTAMPTZ,
  terms_notes TEXT,                   -- Notes about ToS review

  -- Human review
  human_approved BOOLEAN DEFAULT FALSE,
  approved_by TEXT,
  approved_at TIMESTAMPTZ,
  review_notes TEXT,

  -- Crawl schedule
  crawl_frequency_hours INTEGER DEFAULT 24,
  last_crawl_at TIMESTAMPTZ,
  next_crawl_at TIMESTAMPTZ,

  -- Health metrics
  consecutive_failures INTEGER DEFAULT 0,
  last_success_at TIMESTAMPTZ,
  last_error TEXT,

  -- Metadata
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_sources_org_id ON sources(org_id);
CREATE INDEX idx_sources_domain ON sources(domain);
CREATE INDEX idx_sources_status ON sources(status);
CREATE INDEX idx_sources_crawl_allowed ON sources(crawl_allowed) WHERE crawl_allowed = TRUE;
CREATE INDEX idx_sources_next_crawl ON sources(next_crawl_at) WHERE status = 'approved' AND crawl_allowed = TRUE;
CREATE INDEX idx_sources_type ON sources(source_type);

-- Updated_at trigger
CREATE TRIGGER update_sources_updated_at
  BEFORE UPDATE ON sources
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Comments
COMMENT ON TABLE sources IS 'Web sources to crawl or link to for housing availability signals';
COMMENT ON COLUMN sources.crawl_allowed IS 'Whether this source can be actively crawled (vs link-only)';
COMMENT ON COLUMN sources.parser_config IS 'JSON configuration for custom parsing rules';
COMMENT ON COLUMN sources.robots_txt_allows IS 'Result of robots.txt check for our user-agent';
