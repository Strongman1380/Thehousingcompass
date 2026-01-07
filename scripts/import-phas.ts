/**
 * Import Nebraska PHAs from seed data into Supabase
 *
 * Usage:
 *   npx tsx scripts/import-phas.ts
 *
 * Requirements:
 *   - SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY environment variables
 *   - data/seed/nebraska_phas.json file
 */

import { createClient } from '@supabase/supabase-js'
import fs from 'fs'
import path from 'path'

// Configuration
const SUPABASE_URL = process.env.SUPABASE_URL
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('Error: Missing required environment variables')
  console.error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY')
  process.exit(1)
}

// Create Supabase client with service role key (bypasses RLS)
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})

interface PHASeedData {
  pha_code: string
  name: string
  formal_name: string
  city: string
  address: string
  zip_code: string
  phone: string
  website_url?: string
  service_area_counties: string[]
  service_area_cities: string[]
}

interface SeedFile {
  metadata: {
    source: string
    source_url: string
    retrieved_date: string
    notes: string
  }
  phas: PHASeedData[]
}

async function importPHAs() {
  console.log('Starting Nebraska PHA import...\n')

  // Read seed data
  const seedPath = path.join(__dirname, '..', 'data', 'seed', 'nebraska_phas.json')

  if (!fs.existsSync(seedPath)) {
    console.error(`Error: Seed file not found at ${seedPath}`)
    process.exit(1)
  }

  const seedData: SeedFile = JSON.parse(fs.readFileSync(seedPath, 'utf-8'))

  console.log(`Source: ${seedData.metadata.source}`)
  console.log(`Retrieved: ${seedData.metadata.retrieved_date}`)
  console.log(`PHAs to import: ${seedData.phas.length}\n`)

  let imported = 0
  let updated = 0
  let errors = 0

  for (const pha of seedData.phas) {
    try {
      // Check if PHA already exists by pha_code
      const { data: existing } = await supabase
        .from('organizations')
        .select('id')
        .eq('pha_code', pha.pha_code)
        .single()

      const orgData = {
        name: pha.name,
        formal_name: pha.formal_name,
        type: 'PHA' as const,
        address: pha.address,
        city: pha.city,
        state: 'NE',
        zip_code: pha.zip_code,
        phone: pha.phone,
        website_url: pha.website_url || null,
        service_area_counties: pha.service_area_counties,
        service_area_cities: pha.service_area_cities,
        statewide: false,
        pha_code: pha.pha_code,
        source_attribution: seedData.metadata.source,
        source_url: seedData.metadata.source_url,
        is_active: true,
        last_verified_at: new Date().toISOString(),
      }

      if (existing) {
        // Update existing
        const { error } = await supabase
          .from('organizations')
          .update(orgData)
          .eq('id', existing.id)

        if (error) throw error

        console.log(`  Updated: ${pha.name} (${pha.pha_code})`)
        updated++
      } else {
        // Insert new
        const { error } = await supabase.from('organizations').insert(orgData)

        if (error) throw error

        console.log(`  Imported: ${pha.name} (${pha.pha_code})`)
        imported++
      }

      // Also create a Source entry for the PHA website (link-only)
      if (pha.website_url) {
        const domain = new URL(pha.website_url).hostname

        // Check if source already exists
        const { data: existingSource } = await supabase
          .from('sources')
          .select('id')
          .eq('domain', domain)
          .single()

        if (!existingSource) {
          const { error: sourceError } = await supabase.from('sources').insert({
            domain,
            base_url: pha.website_url,
            name: `${pha.name} Website`,
            source_type: 'vacancy_page',
            status: 'link_only',
            crawl_allowed: false,
            human_approved: false,
            crawl_frequency_hours: 24,
            consecutive_failures: 0,
          })

          if (sourceError) {
            console.warn(`    Warning: Could not create source for ${domain}: ${sourceError.message}`)
          } else {
            console.log(`    Created source: ${domain} (link-only)`)
          }
        }
      }
    } catch (error) {
      console.error(`  Error importing ${pha.name}: ${error}`)
      errors++
    }
  }

  console.log('\n' + '='.repeat(50))
  console.log('Import Summary:')
  console.log(`  New PHAs imported: ${imported}`)
  console.log(`  PHAs updated: ${updated}`)
  console.log(`  Errors: ${errors}`)
  console.log(`  Total processed: ${seedData.phas.length}`)
  console.log('='.repeat(50))
}

// Run import
importPHAs()
  .then(() => {
    console.log('\nImport completed successfully!')
    process.exit(0)
  })
  .catch((error) => {
    console.error('\nImport failed:', error)
    process.exit(1)
  })
