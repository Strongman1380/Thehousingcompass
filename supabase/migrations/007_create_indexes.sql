-- Migration: Additional indexes and full-text search setup
-- Nebraska Housing Navigation Platform

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS pg_trgm;      -- Trigram matching for fuzzy search
CREATE EXTENSION IF NOT EXISTS unaccent;     -- Remove accents for search normalization

-- Full-text search configuration
CREATE TEXT SEARCH CONFIGURATION housing_search (COPY = english);

-- Create a function for generating search vectors
CREATE OR REPLACE FUNCTION make_searchable(text_array TEXT[])
RETURNS tsvector AS $$
BEGIN
  RETURN to_tsvector('english', array_to_string(text_array, ' '));
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Add search vector columns for faster full-text search

-- Organizations search vector
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS search_vector tsvector;

CREATE OR REPLACE FUNCTION organizations_search_vector_update()
RETURNS TRIGGER AS $$
BEGIN
  NEW.search_vector := to_tsvector('english',
    COALESCE(NEW.name, '') || ' ' ||
    COALESCE(NEW.description, '') || ' ' ||
    COALESCE(NEW.city, '') || ' ' ||
    COALESCE(NEW.formal_name, '') || ' ' ||
    COALESCE(array_to_string(NEW.service_area_cities, ' '), '') || ' ' ||
    COALESCE(array_to_string(NEW.service_area_counties, ' '), '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER organizations_search_vector_trigger
  BEFORE INSERT OR UPDATE ON organizations
  FOR EACH ROW
  EXECUTE FUNCTION organizations_search_vector_update();

CREATE INDEX idx_organizations_search_vector ON organizations USING GIN(search_vector);

-- Programs search vector
ALTER TABLE programs ADD COLUMN IF NOT EXISTS search_vector tsvector;

CREATE OR REPLACE FUNCTION programs_search_vector_update()
RETURNS TRIGGER AS $$
BEGIN
  NEW.search_vector := to_tsvector('english',
    COALESCE(NEW.name, '') || ' ' ||
    COALESCE(NEW.description, '') || ' ' ||
    COALESCE(NEW.eligibility_description, '') || ' ' ||
    COALESCE(NEW.how_to_apply, '') || ' ' ||
    COALESCE(array_to_string(NEW.cities_served, ' '), '') || ' ' ||
    COALESCE(array_to_string(NEW.counties_served, ' '), '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER programs_search_vector_trigger
  BEFORE INSERT OR UPDATE ON programs
  FOR EACH ROW
  EXECUTE FUNCTION programs_search_vector_update();

CREATE INDEX idx_programs_search_vector ON programs USING GIN(search_vector);

-- Properties search vector
ALTER TABLE properties ADD COLUMN IF NOT EXISTS search_vector tsvector;

CREATE OR REPLACE FUNCTION properties_search_vector_update()
RETURNS TRIGGER AS $$
BEGIN
  NEW.search_vector := to_tsvector('english',
    COALESCE(NEW.name, '') || ' ' ||
    COALESCE(NEW.description, '') || ' ' ||
    COALESCE(NEW.address, '') || ' ' ||
    COALESCE(NEW.city, '') || ' ' ||
    COALESCE(NEW.county, '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER properties_search_vector_trigger
  BEFORE INSERT OR UPDATE ON properties
  FOR EACH ROW
  EXECUTE FUNCTION properties_search_vector_update();

CREATE INDEX idx_properties_search_vector ON properties USING GIN(search_vector);

-- Listing signals search (lighter weight - just for content search)
CREATE INDEX idx_listing_signals_content_search
  ON listing_signals
  USING GIN(to_tsvector('english', COALESCE(title, '') || ' ' || COALESCE(content_excerpt, '')));

-- Composite indexes for common query patterns

-- Organizations: type + active + city
CREATE INDEX idx_organizations_type_city
  ON organizations(type, city)
  WHERE is_active = TRUE;

-- Programs: category + county
CREATE INDEX idx_programs_category_county
  ON programs(category)
  WHERE is_active = TRUE;

-- Properties: city + voucher-friendly
CREATE INDEX idx_properties_city_voucher
  ON properties(city, voucher_friendly)
  WHERE is_active = TRUE;

-- Listing signals: active + type + city + recent
CREATE INDEX idx_signals_active_recent
  ON listing_signals(signal_type, city, last_seen_at DESC)
  WHERE is_active = TRUE;

-- Sources: approved + next crawl time
CREATE INDEX idx_sources_crawl_due
  ON sources(next_crawl_at)
  WHERE status = 'approved' AND crawl_allowed = TRUE;

-- Nebraska counties reference table (for validation and dropdowns)
CREATE TABLE IF NOT EXISTS nebraska_counties (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  fips_code TEXT,
  population INTEGER,
  county_seat TEXT
);

-- Insert Nebraska counties
INSERT INTO nebraska_counties (name, fips_code) VALUES
  ('Adams', '31001'),
  ('Antelope', '31003'),
  ('Arthur', '31005'),
  ('Banner', '31007'),
  ('Blaine', '31009'),
  ('Boone', '31011'),
  ('Box Butte', '31013'),
  ('Boyd', '31015'),
  ('Brown', '31017'),
  ('Buffalo', '31019'),
  ('Burt', '31021'),
  ('Butler', '31023'),
  ('Cass', '31025'),
  ('Cedar', '31027'),
  ('Chase', '31029'),
  ('Cherry', '31031'),
  ('Cheyenne', '31033'),
  ('Clay', '31035'),
  ('Colfax', '31037'),
  ('Cuming', '31039'),
  ('Custer', '31041'),
  ('Dakota', '31043'),
  ('Dawes', '31045'),
  ('Dawson', '31047'),
  ('Deuel', '31049'),
  ('Dixon', '31051'),
  ('Dodge', '31053'),
  ('Douglas', '31055'),
  ('Dundy', '31057'),
  ('Fillmore', '31059'),
  ('Franklin', '31061'),
  ('Frontier', '31063'),
  ('Furnas', '31065'),
  ('Gage', '31067'),
  ('Garden', '31069'),
  ('Garfield', '31071'),
  ('Gosper', '31073'),
  ('Grant', '31075'),
  ('Greeley', '31077'),
  ('Hall', '31079'),
  ('Hamilton', '31081'),
  ('Harlan', '31083'),
  ('Hayes', '31085'),
  ('Hitchcock', '31087'),
  ('Holt', '31089'),
  ('Hooker', '31091'),
  ('Howard', '31093'),
  ('Jefferson', '31095'),
  ('Johnson', '31097'),
  ('Kearney', '31099'),
  ('Keith', '31101'),
  ('Keya Paha', '31103'),
  ('Kimball', '31105'),
  ('Knox', '31107'),
  ('Lancaster', '31109'),
  ('Lincoln', '31111'),
  ('Logan', '31113'),
  ('Loup', '31115'),
  ('Madison', '31119'),
  ('McPherson', '31117'),
  ('Merrick', '31121'),
  ('Morrill', '31123'),
  ('Nance', '31125'),
  ('Nemaha', '31127'),
  ('Nuckolls', '31129'),
  ('Otoe', '31131'),
  ('Pawnee', '31133'),
  ('Perkins', '31135'),
  ('Phelps', '31137'),
  ('Pierce', '31139'),
  ('Platte', '31141'),
  ('Polk', '31143'),
  ('Red Willow', '31145'),
  ('Richardson', '31147'),
  ('Rock', '31149'),
  ('Saline', '31151'),
  ('Sarpy', '31153'),
  ('Saunders', '31155'),
  ('Scotts Bluff', '31157'),
  ('Seward', '31159'),
  ('Sheridan', '31161'),
  ('Sherman', '31163'),
  ('Sioux', '31165'),
  ('Stanton', '31167'),
  ('Thayer', '31169'),
  ('Thomas', '31171'),
  ('Thurston', '31173'),
  ('Valley', '31175'),
  ('Washington', '31177'),
  ('Wayne', '31179'),
  ('Webster', '31181'),
  ('Wheeler', '31183'),
  ('York', '31185')
ON CONFLICT (name) DO NOTHING;

COMMENT ON TABLE nebraska_counties IS 'Reference table of all 93 Nebraska counties';
