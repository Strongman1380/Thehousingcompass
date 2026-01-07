-- Migration: Row Level Security (RLS) policies
-- Nebraska Housing Navigation Platform

-- Enable RLS on all tables
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE listing_signals ENABLE ROW LEVEL SECURITY;
ALTER TABLE crawl_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE crawl_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE nebraska_counties ENABLE ROW LEVEL SECURITY;

-- ============================================
-- PUBLIC READ ACCESS POLICIES
-- ============================================

-- Organizations: Public read access for active organizations
CREATE POLICY "Organizations are viewable by everyone"
  ON organizations FOR SELECT
  USING (is_active = TRUE);

-- Programs: Public read access for active programs
CREATE POLICY "Programs are viewable by everyone"
  ON programs FOR SELECT
  USING (is_active = TRUE);

-- Properties: Public read access for active properties
CREATE POLICY "Properties are viewable by everyone"
  ON properties FOR SELECT
  USING (is_active = TRUE);

-- Listing Signals: Public read access for active signals
CREATE POLICY "Listing signals are viewable by everyone"
  ON listing_signals FOR SELECT
  USING (is_active = TRUE);

-- Nebraska Counties: Public read access (reference data)
CREATE POLICY "Counties are viewable by everyone"
  ON nebraska_counties FOR SELECT
  USING (TRUE);

-- ============================================
-- ADMIN WRITE ACCESS POLICIES
-- ============================================
-- Note: These use service_role key or authenticated users with admin role

-- Helper function to check if user is admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  -- Check if the request is using service_role (backend/crawler)
  IF current_setting('request.jwt.claims', TRUE)::json->>'role' = 'service_role' THEN
    RETURN TRUE;
  END IF;

  -- Check if authenticated user has admin role in metadata
  IF current_setting('request.jwt.claims', TRUE)::json->'user_metadata'->>'role' = 'admin' THEN
    RETURN TRUE;
  END IF;

  -- Check app_metadata for admin role
  IF current_setting('request.jwt.claims', TRUE)::json->'app_metadata'->>'role' = 'admin' THEN
    RETURN TRUE;
  END IF;

  RETURN FALSE;
EXCEPTION
  WHEN OTHERS THEN
    RETURN FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Organizations: Admin insert/update/delete
CREATE POLICY "Admins can insert organizations"
  ON organizations FOR INSERT
  WITH CHECK (is_admin());

CREATE POLICY "Admins can update organizations"
  ON organizations FOR UPDATE
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Admins can delete organizations"
  ON organizations FOR DELETE
  USING (is_admin());

-- Programs: Admin insert/update/delete
CREATE POLICY "Admins can insert programs"
  ON programs FOR INSERT
  WITH CHECK (is_admin());

CREATE POLICY "Admins can update programs"
  ON programs FOR UPDATE
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Admins can delete programs"
  ON programs FOR DELETE
  USING (is_admin());

-- Properties: Admin insert/update/delete
CREATE POLICY "Admins can insert properties"
  ON properties FOR INSERT
  WITH CHECK (is_admin());

CREATE POLICY "Admins can update properties"
  ON properties FOR UPDATE
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Admins can delete properties"
  ON properties FOR DELETE
  USING (is_admin());

-- Sources: Admin-only (no public read)
CREATE POLICY "Admins can view sources"
  ON sources FOR SELECT
  USING (is_admin());

CREATE POLICY "Admins can insert sources"
  ON sources FOR INSERT
  WITH CHECK (is_admin());

CREATE POLICY "Admins can update sources"
  ON sources FOR UPDATE
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Admins can delete sources"
  ON sources FOR DELETE
  USING (is_admin());

-- Listing Signals: Admin insert/update/delete
CREATE POLICY "Admins can insert listing signals"
  ON listing_signals FOR INSERT
  WITH CHECK (is_admin());

CREATE POLICY "Admins can update listing signals"
  ON listing_signals FOR UPDATE
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Admins can delete listing signals"
  ON listing_signals FOR DELETE
  USING (is_admin());

-- Crawl Logs: Admin-only
CREATE POLICY "Admins can view crawl logs"
  ON crawl_logs FOR SELECT
  USING (is_admin());

CREATE POLICY "Admins can insert crawl logs"
  ON crawl_logs FOR INSERT
  WITH CHECK (is_admin());

-- Crawl Queue: Admin-only
CREATE POLICY "Admins can view crawl queue"
  ON crawl_queue FOR SELECT
  USING (is_admin());

CREATE POLICY "Admins can manage crawl queue"
  ON crawl_queue FOR ALL
  USING (is_admin())
  WITH CHECK (is_admin());

-- ============================================
-- SERVICE ROLE BYPASS
-- ============================================
-- The service_role key bypasses RLS by default in Supabase.
-- This is used by the crawler worker and backend scripts.
-- No additional policies needed for service role.

-- ============================================
-- COMMENTS
-- ============================================
COMMENT ON FUNCTION is_admin() IS 'Check if current user/request has admin privileges';
