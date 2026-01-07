import type { ExternalPlatform } from './types'

export const EXTERNAL_PLATFORMS: ExternalPlatform[] = [
  {
    name: 'Facebook Marketplace',
    icon: 'house',
    searchUrlTemplate: 'https://www.facebook.com/marketplace/category/property-rentals?query={location}'
  },
  {
    name: 'Craigslist',
    icon: 'list',
    searchUrlTemplate: 'https://geo.craigslist.org/iso/us?housing'
  },
  {
    name: 'Apartments.com',
    icon: 'building',
    searchUrlTemplate: 'https://www.apartments.com/{location}'
  },
  {
    name: 'Zillow Rentals',
    icon: 'map-pin',
    searchUrlTemplate: 'https://www.zillow.com/homes/for_rent/{location}'
  }
]

export function buildSearchUrl(platform: ExternalPlatform, location: string): string {
  return platform.searchUrlTemplate.replace('{location}', encodeURIComponent(location))
}
