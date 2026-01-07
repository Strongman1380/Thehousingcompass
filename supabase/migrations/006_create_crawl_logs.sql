-- Migration: Create crawl_logs table
-- Nebraska Housing Navigation Platform

-- Crawl status enum
CREATE TYPE crawl_status AS ENUM (
  'pending',
  'running',
  'completed',
  'failed',
  'cancelled'
);

-- Crawl logs table - audit trail of crawl operations
CREATE TABLE crawl_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Relationship
  source_id UUID NOT NULL REFERENCES sources(id) ON DELETE CASCADE,

  -- Timing
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  duration_ms INTEGER,

  -- Status
  status crawl_status NOT NULL DEFAULT 'pending',

  -- Results
  items_found INTEGER DEFAULT 0,
  items_new INTEGER DEFAULT 0,
  items_updated INTEGER DEFAULT 0,
  items_unchanged INTEGER DEFAULT 0,

  -- Error tracking
  error_message TEXT,
  error_stack TEXT,

  -- Request details
  http_status INTEGER,
  response_size_bytes INTEGER,

  -- Compliance
  robots_respected BOOLEAN DEFAULT TRUE,
  rate_limit_respected BOOLEAN DEFAULT TRUE,

  -- Debug info
  user_agent TEXT,
  request_headers JSONB,

  -- Metadata
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_crawl_logs_source_id ON crawl_logs(source_id);
CREATE INDEX idx_crawl_logs_status ON crawl_logs(status);
CREATE INDEX idx_crawl_logs_started_at ON crawl_logs(started_at);
CREATE INDEX idx_crawl_logs_source_date ON crawl_logs(source_id, started_at DESC);

-- Partition hint (for future scaling)
-- Consider partitioning by month if logs grow large

-- Comments
COMMENT ON TABLE crawl_logs IS 'Audit log of all crawl operations';
COMMENT ON COLUMN crawl_logs.duration_ms IS 'Total crawl duration in milliseconds';
COMMENT ON COLUMN crawl_logs.items_found IS 'Total listing signals found in this crawl';


-- Crawl queue table - for managing scheduled crawls
CREATE TABLE crawl_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  source_id UUID NOT NULL REFERENCES sources(id) ON DELETE CASCADE,

  -- Scheduling
  scheduled_for TIMESTAMPTZ NOT NULL,
  priority INTEGER DEFAULT 0,         -- Higher = more urgent

  -- Status
  status TEXT DEFAULT 'pending',      -- 'pending', 'processing', 'completed', 'failed'
  locked_at TIMESTAMPTZ,
  locked_by TEXT,                     -- Worker ID that claimed this job

  -- Retry handling
  attempts INTEGER DEFAULT 0,
  max_attempts INTEGER DEFAULT 3,
  last_error TEXT,

  -- Metadata
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_crawl_queue_status ON crawl_queue(status);
CREATE INDEX idx_crawl_queue_scheduled ON crawl_queue(scheduled_for) WHERE status = 'pending';
CREATE INDEX idx_crawl_queue_source ON crawl_queue(source_id);

-- Updated_at trigger
CREATE TRIGGER update_crawl_queue_updated_at
  BEFORE UPDATE ON crawl_queue
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Comments
COMMENT ON TABLE crawl_queue IS 'Queue of scheduled crawl jobs';
COMMENT ON COLUMN crawl_queue.locked_by IS 'Worker ID that claimed this job for processing';
