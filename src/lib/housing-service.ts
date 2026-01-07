import type { HousingListing, SearchLocation } from './types'

const MOCK_LISTINGS: Omit<HousingListing, 'id' | 'distance'>[] = [
  {
    title: '2BR Affordable Housing Unit',
    description: 'Income-restricted apartment in downtown area. Utilities included.',
    location: 'Downtown',
    price: 950,
    propertyType: 'apartment',
    source: 'City Housing Authority',
    sourceType: 'government',
    url: 'https://example.com/listing1',
    postedDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    verified: true
  },
  {
    title: 'Transitional Housing Program',
    description: 'Short-term housing with support services. Call for eligibility.',
    location: 'Northside',
    priceRange: 'Income-based',
    propertyType: 'apartment',
    source: 'Hope Community Services',
    sourceType: 'nonprofit',
    url: 'https://example.com/listing2',
    postedDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    verified: true
  },
  {
    title: 'Studio Apartment Available',
    description: 'Newly renovated studio, first month half off.',
    location: 'Eastside',
    price: 850,
    propertyType: 'apartment',
    source: 'Summit Property Management',
    sourceType: 'property-management',
    url: 'https://example.com/listing3',
    postedDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    verified: false
  },
  {
    title: 'Private Room in Shared House',
    description: 'Quiet neighborhood, utilities included, no deposit required.',
    location: 'West End',
    price: 600,
    propertyType: 'room',
    source: 'Community Member',
    sourceType: 'community',
    url: 'https://example.com/listing4',
    postedDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    verified: false
  },
  {
    title: '3BR Family Home',
    description: 'Pet-friendly house with yard, near schools.',
    location: 'Southside',
    price: 1450,
    propertyType: 'house',
    source: 'Local Realty Group',
    sourceType: 'property-management',
    url: 'https://example.com/listing5',
    postedDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    verified: false
  },
  {
    title: 'Emergency Housing Voucher Accepted',
    description: '1BR apartment accepting Section 8 and emergency vouchers.',
    location: 'Central District',
    price: 1100,
    propertyType: 'apartment',
    source: 'County Housing Services',
    sourceType: 'government',
    url: 'https://example.com/listing6',
    postedDate: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    verified: true
  },
  {
    title: 'Sober Living Community',
    description: 'Supportive housing for individuals in recovery. Shared kitchen.',
    location: 'Hillside',
    priceRange: '$400-700',
    propertyType: 'room',
    source: 'New Horizons Foundation',
    sourceType: 'nonprofit',
    url: 'https://example.com/listing7',
    postedDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    verified: true
  },
  {
    title: 'Furnished Room Available Now',
    description: 'Month-to-month lease, all utilities included.',
    location: 'Downtown',
    price: 725,
    propertyType: 'room',
    source: 'Community Member',
    sourceType: 'community',
    url: 'https://example.com/listing8',
    postedDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    verified: false
  }
]

function generateId(): string {
  return Math.random().toString(36).substring(2, 11)
}

function calculateDistance(): number {
  return Math.floor(Math.random() * 20) + 1
}

export async function fetchHousingListings(
  location: SearchLocation
): Promise<HousingListing[]> {
  await new Promise(resolve => setTimeout(resolve, 800))

  const listings: HousingListing[] = MOCK_LISTINGS.map(listing => ({
    ...listing,
    id: generateId(),
    distance: calculateDistance()
  })).filter(listing => listing.distance! <= location.radius)

  return listings
}

export async function geocodeLocation(query: string): Promise<SearchLocation | null> {
  await new Promise(resolve => setTimeout(resolve, 300))
  
  const locations: Record<string, SearchLocation> = {
    'seattle': { name: 'Seattle, WA', lat: 47.6062, lng: -122.3321, radius: 10 },
    'portland': { name: 'Portland, OR', lat: 45.5152, lng: -122.6784, radius: 10 },
    'spokane': { name: 'Spokane, WA', lat: 47.6588, lng: -117.4260, radius: 10 },
  }
  
  const normalized = query.toLowerCase().trim()
  
  for (const [key, location] of Object.entries(locations)) {
    if (normalized.includes(key)) {
      return location
    }
  }
  
  if (/^\d{5}$/.test(normalized)) {
    return { name: `ZIP ${normalized}`, lat: 0, lng: 0, radius: 10 }
  }
  
  return { name: query, radius: 10 }
}
