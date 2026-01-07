/**
 * Fetch Nebraska PHA data from HUD sources
 *
 * This script provides utilities to fetch and parse PHA data from HUD.
 * The primary source is the HUD PHA Contact Report PDF.
 *
 * Usage:
 *   npx tsx scripts/fetch-hud-data.ts
 *
 * Note: The HUD PHA Contact Report is a PDF file that needs to be manually
 * downloaded and parsed. This script provides helper functions for processing.
 */

import fs from 'fs'
import path from 'path'

// HUD Data Sources
const HUD_SOURCES = {
  // PHA Contact Report PDF for Nebraska
  phaContactReport: 'https://www.hud.gov/sites/dfiles/PIH/documents/PHA_Contact_Report_NE.pdf',

  // HUD Open Data - Picture of Subsidized Households (not real-time vacancies)
  pictureData: 'https://www.huduser.gov/portal/datasets/assthsg.html',

  // HUD API endpoint (requires API key)
  hudApi: 'https://www.hud.gov/api/',
}

interface PHARecord {
  phaCode: string
  name: string
  formalName?: string
  city: string
  address?: string
  zipCode?: string
  phone?: string
  website?: string
  counties: string[]
}

/**
 * Parse a line from the HUD PHA Contact Report
 * Format varies but typically includes:
 * PHA Code | Name | Address | City | State | ZIP | Phone
 */
function parsePHALine(line: string): PHARecord | null {
  // This is a placeholder - actual PDF parsing would require pdf-parse or similar
  const parts = line.split('|').map((s) => s.trim())

  if (parts.length < 5) return null

  return {
    phaCode: parts[0],
    name: parts[1],
    city: parts[3],
    address: parts[2],
    zipCode: parts[5],
    phone: parts[6],
    counties: [],
  }
}

/**
 * Map cities to Nebraska counties
 */
const CITY_TO_COUNTY: Record<string, string> = {
  Omaha: 'Douglas',
  Lincoln: 'Lancaster',
  'Bellevue': 'Sarpy',
  'Grand Island': 'Hall',
  Kearney: 'Buffalo',
  Fremont: 'Dodge',
  Hastings: 'Adams',
  Norfolk: 'Madison',
  'North Platte': 'Lincoln',
  Columbus: 'Platte',
  Papillion: 'Sarpy',
  'La Vista': 'Sarpy',
  Scottsbluff: 'Scotts Bluff',
  'South Sioux City': 'Dakota',
  Beatrice: 'Gage',
  Lexington: 'Dawson',
  Alliance: 'Box Butte',
  Blair: 'Washington',
  York: 'York',
  McCook: 'Red Willow',
  'Nebraska City': 'Otoe',
  Seward: 'Seward',
  Crete: 'Saline',
  Sidney: 'Cheyenne',
  Plattsmouth: 'Cass',
  Gering: 'Scotts Bluff',
  Wayne: 'Wayne',
  Holdrege: 'Phelps',
  Chadron: 'Dawes',
  Schuyler: 'Colfax',
}

function getCountyForCity(city: string): string | undefined {
  return CITY_TO_COUNTY[city]
}

/**
 * Generate a seed file template from parsed data
 */
function generateSeedTemplate(phas: PHARecord[]): void {
  const seedData = {
    metadata: {
      source: 'HUD PHA Contact Report - Nebraska',
      source_url: HUD_SOURCES.phaContactReport,
      retrieved_date: new Date().toISOString().split('T')[0],
      notes: 'Generated from HUD IMS/PIC system data',
    },
    phas: phas.map((pha) => ({
      pha_code: pha.phaCode,
      name: pha.name,
      formal_name: pha.formalName || pha.name,
      city: pha.city,
      address: pha.address || '',
      zip_code: pha.zipCode || '',
      phone: pha.phone || '',
      website_url: pha.website,
      service_area_counties: pha.counties.length
        ? pha.counties
        : [getCountyForCity(pha.city)].filter(Boolean),
      service_area_cities: [pha.city],
    })),
  }

  const outputPath = path.join(__dirname, '..', 'data', 'seed', 'nebraska_phas_generated.json')
  fs.writeFileSync(outputPath, JSON.stringify(seedData, null, 2))
  console.log(`Generated seed file: ${outputPath}`)
}

/**
 * Instructions for manual data collection
 */
function printInstructions(): void {
  console.log(`
Nebraska PHA Data Collection Instructions
=========================================

1. DOWNLOAD HUD PHA CONTACT REPORT
   URL: ${HUD_SOURCES.phaContactReport}
   - This PDF contains all Nebraska PHAs with contact information
   - Updated periodically by HUD

2. ALTERNATIVE: HUD HOUSING AUTHORITY WEBSITES LIST
   URL: https://www.hud.gov/states/nebraska/renting/hawebsites
   - Contains links to individual PHA websites

3. DATA POINTS TO COLLECT FOR EACH PHA:
   - PHA Code (e.g., NE001)
   - Name
   - Formal/Legal Name
   - Street Address
   - City
   - ZIP Code
   - Phone Number
   - Website URL (if available)
   - Counties Served
   - Programs Offered (Public Housing, Section 8, etc.)

4. UPDATE THE SEED FILE
   After collecting data, update: data/seed/nebraska_phas.json

5. RUN THE IMPORT SCRIPT
   npx tsx scripts/import-phas.ts

Nebraska has approximately 50+ Public Housing Authorities.
Major PHAs include:
- Omaha Housing Authority (NE001) - Largest in state
- Lincoln Housing Authority (NE002) - Second largest
- Grand Island Housing Authority (NE003)
- And many smaller rural PHAs

For real-time waitlist information, each PHA must be contacted directly
or their website checked - there is no central database.
`)
}

// Main execution
async function main() {
  const args = process.argv.slice(2)

  if (args.includes('--help') || args.includes('-h')) {
    printInstructions()
    return
  }

  console.log('HUD Nebraska PHA Data Fetcher\n')
  console.log('Available Data Sources:')
  console.log(`  - PHA Contact Report: ${HUD_SOURCES.phaContactReport}`)
  console.log(`  - Picture of Subsidized Households: ${HUD_SOURCES.pictureData}`)
  console.log('')

  printInstructions()
}

main().catch(console.error)
