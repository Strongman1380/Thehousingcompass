/**
 * Parser for announcement/news pages
 *
 * Extracts waitlist open/closed announcements and
 * application window information.
 */

import * as cheerio from 'cheerio'
import { Source, ListingSignalInsert, generateSignalHash } from '../db.js'

// Patterns for announcement detection
const ANNOUNCEMENT_PATTERNS = {
  // Waitlist open patterns
  waitlistOpen: [
    /waitlist\s+(?:is\s+)?(?:now\s+)?open/i,
    /(?:now\s+)?accepting\s+applications/i,
    /applications?\s+(?:are\s+)?(?:now\s+)?(?:being\s+)?accepted/i,
    /apply\s+now/i,
    /waitlist\s+opening/i,
    /lottery\s+(?:is\s+)?open/i,
  ],

  // Waitlist closed patterns
  waitlistClosed: [
    /waitlist\s+(?:is\s+)?(?:now\s+)?closed/i,
    /no\s+longer\s+accepting/i,
    /applications?\s+(?:are\s+)?closed/i,
    /waitlist\s+(?:has\s+)?closed/i,
    /not\s+accepting\s+applications/i,
  ],

  // Application window patterns
  applicationWindow: [
    /applications?\s+(?:will\s+)?(?:be\s+)?accepted\s+(?:from|between|starting)/i,
    /(?:application|lottery)\s+period/i,
    /deadline\s+(?:is|:)/i,
    /apply\s+(?:by|before)/i,
  ],

  // Date patterns
  dates: [
    /(?:january|february|march|april|may|june|july|august|september|october|november|december)\s+\d{1,2}(?:st|nd|rd|th)?,?\s*\d{4}/gi,
    /\d{1,2}\/\d{1,2}\/\d{2,4}/g,
    /\d{4}-\d{2}-\d{2}/g,
  ],

  // Program name patterns
  programs: [
    /section\s*8/i,
    /housing\s+choice\s+voucher/i,
    /public\s+housing/i,
    /low[\s-]?income/i,
    /affordable\s+housing/i,
    /senior\s+housing/i,
    /family\s+housing/i,
    /hcv/i,
  ],
}

/**
 * Parse an announcement page and extract signals
 */
export async function parseAnnouncementPage(
  html: string,
  source: Source
): Promise<ListingSignalInsert[]> {
  const $ = cheerio.load(html)
  const signals: ListingSignalInsert[] = []

  // Remove navigation elements
  $('script, style, nav, header, footer').remove()

  // Look for news/announcement sections
  const newsContainers = $(
    'article, .news, .announcement, .update, .post, .entry, [class*="news"], [class*="announcement"]'
  )

  // Also check main content area
  const mainContent = $('main, .content, .main, #content, #main')

  // Combine and process
  const containers = newsContainers.length > 0 ? newsContainers : mainContent

  containers.each((_, container) => {
    const $container = $(container)
    const text = $container.text()
    const htmlContent = $container.html() || ''

    // Skip short content
    if (text.length < 100) return

    // Check for waitlist open
    const isWaitlistOpen = ANNOUNCEMENT_PATTERNS.waitlistOpen.some((p) => p.test(text))

    // Check for waitlist closed
    const isWaitlistClosed = ANNOUNCEMENT_PATTERNS.waitlistClosed.some((p) => p.test(text))

    // Check for application window
    const isApplicationWindow = ANNOUNCEMENT_PATTERNS.applicationWindow.some((p) => p.test(text))

    // Skip if no relevant patterns found
    if (!isWaitlistOpen && !isWaitlistClosed && !isApplicationWindow) return

    // Determine signal type
    let signalType: 'waitlist_open' | 'waitlist_closed' | 'application_window'
    if (isWaitlistOpen && !isWaitlistClosed) {
      signalType = 'waitlist_open'
    } else if (isWaitlistClosed) {
      signalType = 'waitlist_closed'
    } else {
      signalType = 'application_window'
    }

    // Extract title
    const titleEl = $container.find('h1, h2, h3, .title, .headline').first()
    let title = titleEl.length > 0 ? titleEl.text().trim() : ''
    if (!title) {
      // Use first line or program mention
      const firstLine = text.split('\n')[0]?.trim()
      title = firstLine?.substring(0, 100) || ''
    }

    // Extract dates
    const dates: string[] = []
    for (const pattern of ANNOUNCEMENT_PATTERNS.dates) {
      const matches = text.match(pattern)
      if (matches) {
        dates.push(...matches)
      }
    }

    // Try to parse deadline date
    let applicationDeadline: string | undefined
    if (dates.length > 0) {
      try {
        const parsed = new Date(dates[dates.length - 1]) // Usually the last date is deadline
        if (!isNaN(parsed.getTime())) {
          applicationDeadline = parsed.toISOString().split('T')[0]
        }
      } catch {
        // Ignore parse errors
      }
    }

    // Extract program type from text
    let programType = ''
    for (const pattern of ANNOUNCEMENT_PATTERNS.programs) {
      const match = text.match(pattern)
      if (match) {
        programType = match[0]
        break
      }
    }

    // Get city from source config
    let city: string | undefined
    if (source.parser_config?.city) {
      city = source.parser_config.city as string
    }

    // Create signal
    const signal: ListingSignalInsert = {
      source_id: source.id,
      org_id: source.org_id,
      signal_type: signalType,
      title: title.substring(0, 255) || `${programType} Waitlist ${signalType.replace('_', ' ')}`,
      content_excerpt: text.substring(0, 500),
      city,
      application_deadline: applicationDeadline,
      source_url: source.base_url,
      raw_hash: '', // Set below
      confidence_score: calculateAnnouncementConfidence(signalType, dates.length > 0, !!programType),
      raw_html_snippet: htmlContent.substring(0, 1000),
      extracted_data: {
        fullText: text.substring(0, 2000),
        datesFound: dates,
        programType,
      },
    }

    // Generate hash
    signal.raw_hash = generateSignalHash({
      org_id: signal.org_id,
      signal_type: signal.signal_type,
      source_url: signal.source_url,
      title: signal.title,
    })

    signals.push(signal)
  })

  // Deduplicate
  const uniqueSignals = new Map<string, ListingSignalInsert>()
  for (const signal of signals) {
    if (!uniqueSignals.has(signal.raw_hash)) {
      uniqueSignals.set(signal.raw_hash, signal)
    }
  }

  return Array.from(uniqueSignals.values())
}

/**
 * Calculate confidence for announcement signals
 */
function calculateAnnouncementConfidence(
  signalType: string,
  hasDate: boolean,
  hasProgram: boolean
): number {
  let score = 0.5 // Base score for announcements

  // Waitlist open/closed are generally more reliable
  if (signalType === 'waitlist_open' || signalType === 'waitlist_closed') {
    score += 0.2
  }

  if (hasDate) score += 0.15
  if (hasProgram) score += 0.1

  return Math.min(0.95, score)
}
