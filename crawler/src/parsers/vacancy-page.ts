/**
 * Parser for vacancy listing pages
 *
 * Extracts available unit information from housing authority
 * and property management vacancy pages.
 */

import * as cheerio from 'cheerio'
import { Source, ListingSignalInsert, generateSignalHash } from '../db.js'

// Common patterns for vacancy information
const VACANCY_PATTERNS = {
  // Title/heading patterns
  title: [
    '.listing-title',
    '.unit-title',
    '.property-title',
    'h2',
    'h3',
    '.card-title',
    '[class*="title"]',
  ],

  // Bedroom patterns
  bedrooms: [
    /(\d+)\s*(?:bed|br|bedroom)/i,
    /(\d+)\s*BR/i,
    /studio/i,
    /efficiency/i,
  ],

  // Rent patterns
  rent: [
    /\$\s*([\d,]+)(?:\s*\/?\s*(?:mo|month))?/i,
    /rent\s*:?\s*\$?\s*([\d,]+)/i,
    /([\d,]+)\s*(?:per|\/)\s*month/i,
  ],

  // Availability patterns
  availability: [
    /available\s*(?:now|immediately)?/i,
    /move[\s-]*in\s*ready/i,
    /vacant/i,
    /for\s*rent/i,
    /accepting\s*applications/i,
  ],

  // Container patterns for listings
  containers: [
    '.listing',
    '.unit',
    '.vacancy',
    '.property',
    '.available',
    'article',
    '.card',
    '[class*="listing"]',
    '[class*="vacancy"]',
    '[class*="unit"]',
  ],
}

/**
 * Parse a vacancy page and extract listing signals
 */
export async function parseVacancyPage(
  html: string,
  source: Source
): Promise<ListingSignalInsert[]> {
  const $ = cheerio.load(html)
  const signals: ListingSignalInsert[] = []

  // Remove script, style, and navigation elements
  $('script, style, nav, header, footer, .nav, .navigation').remove()

  // Try to find listing containers
  let containers = $([])
  for (const selector of VACANCY_PATTERNS.containers) {
    containers = $(selector)
    if (containers.length > 0) break
  }

  // If no containers found, try to find any section with vacancy keywords
  if (containers.length === 0) {
    containers = $('div, section').filter((_, el) => {
      const text = $(el).text().toLowerCase()
      return (
        text.includes('available') ||
        text.includes('vacancy') ||
        text.includes('for rent')
      )
    })
  }

  // Process each potential listing
  containers.each((_, container) => {
    const $container = $(container)
    const text = $container.text()
    const html = $container.html() || ''

    // Skip if too short or looks like navigation
    if (text.length < 50) return
    if ($container.find('nav, .nav').length > 0) return

    // Check if this looks like a vacancy listing
    const hasAvailabilityKeyword = VACANCY_PATTERNS.availability.some((pattern) =>
      pattern.test(text)
    )
    if (!hasAvailabilityKeyword) return

    // Extract title
    let title = ''
    for (const selector of VACANCY_PATTERNS.title) {
      const el = $container.find(selector).first()
      if (el.length > 0) {
        title = el.text().trim()
        break
      }
    }
    if (!title) {
      // Use first significant text
      title = text.substring(0, 100).trim()
    }

    // Extract bedrooms
    let beds: number | undefined
    for (const pattern of VACANCY_PATTERNS.bedrooms) {
      const match = text.match(pattern)
      if (match) {
        if (/studio|efficiency/i.test(match[0])) {
          beds = 0
        } else {
          beds = parseInt(match[1])
        }
        break
      }
    }

    // Extract rent
    let rent: number | undefined
    let rentText: string | undefined
    for (const pattern of VACANCY_PATTERNS.rent) {
      const match = text.match(pattern)
      if (match) {
        rentText = match[0]
        const amount = match[1]?.replace(/,/g, '')
        if (amount) {
          rent = parseInt(amount)
        }
        break
      }
    }

    // Skip if no meaningful data extracted
    if (!title && !beds && !rent) return

    // Extract address (look for common patterns)
    let address: string | undefined
    const addressMatch = text.match(/\d+\s+[A-Za-z]+(?:\s+[A-Za-z]+)*\s+(?:St|Ave|Blvd|Dr|Rd|Ln|Way|Ct)/i)
    if (addressMatch) {
      address = addressMatch[0]
    }

    // Extract city from address or source
    let city: string | undefined
    if (source.parser_config?.city) {
      city = source.parser_config.city as string
    }

    // Create signal
    const signal: ListingSignalInsert = {
      source_id: source.id,
      org_id: source.org_id,
      signal_type: 'vacancy',
      title: title.substring(0, 255),
      content_excerpt: text.substring(0, 500),
      beds,
      rent,
      rent_text: rentText,
      address,
      city,
      source_url: source.base_url,
      raw_hash: '', // Will be set below
      confidence_score: calculateConfidence(title, beds, rent, address),
      raw_html_snippet: html.substring(0, 1000),
      extracted_data: {
        fullText: text.substring(0, 2000),
      },
    }

    // Generate dedup hash
    signal.raw_hash = generateSignalHash({
      address: signal.address,
      beds: signal.beds,
      rent: signal.rent,
      org_id: signal.org_id,
      signal_type: signal.signal_type,
      source_url: signal.source_url,
      title: signal.title,
    })

    signals.push(signal)
  })

  // Deduplicate by hash (in case of overlapping containers)
  const uniqueSignals = new Map<string, ListingSignalInsert>()
  for (const signal of signals) {
    if (!uniqueSignals.has(signal.raw_hash)) {
      uniqueSignals.set(signal.raw_hash, signal)
    }
  }

  return Array.from(uniqueSignals.values())
}

/**
 * Calculate confidence score based on extracted data quality
 */
function calculateConfidence(
  title?: string,
  beds?: number,
  rent?: number,
  address?: string
): number {
  let score = 0.3 // Base score

  if (title && title.length > 10) score += 0.1
  if (beds !== undefined) score += 0.15
  if (rent !== undefined && rent > 0 && rent < 5000) score += 0.2
  if (address) score += 0.15

  // Cap at 0.95
  return Math.min(0.95, score)
}
