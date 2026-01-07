/**
 * Core crawler logic
 */

import { chromium, Browser, Page } from 'playwright'
import * as cheerio from 'cheerio'
import {
  Source,
  ListingSignalInsert,
  upsertListingSignal,
  createCrawlLog,
  updateCrawlLog,
  generateSignalHash,
  markStaleSignals,
} from './db.js'
import { waitForRateLimit, USER_AGENT, getDomain } from './compliance.js'
import { parseVacancyPage } from './parsers/vacancy-page.js'
import { parseAnnouncementPage } from './parsers/announcement-page.js'

// Browser instance (reused across crawls)
let browser: Browser | null = null

export interface CrawlResult {
  itemsFound: number
  itemsNew: number
  itemsUpdated: number
  errors: string[]
}

/**
 * Get or create browser instance
 */
async function getBrowser(): Promise<Browser> {
  if (!browser || !browser.isConnected()) {
    browser = await chromium.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    })
  }
  return browser
}

/**
 * Fetch a page with proper headers and rate limiting
 */
async function fetchPage(url: string, usePlaywright = false): Promise<string> {
  const domain = getDomain(url)
  await waitForRateLimit(domain)

  if (usePlaywright) {
    // Use Playwright for JavaScript-heavy pages
    const browser = await getBrowser()
    const context = await browser.newContext({
      userAgent: USER_AGENT,
    })
    const page = await context.newPage()

    try {
      await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 })
      const html = await page.content()
      return html
    } finally {
      await page.close()
      await context.close()
    }
  } else {
    // Simple fetch for static pages
    const response = await fetch(url, {
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
      },
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`)
    }

    return await response.text()
  }
}

/**
 * Crawl a single source
 */
export async function crawlSource(source: Source): Promise<CrawlResult> {
  const result: CrawlResult = {
    itemsFound: 0,
    itemsNew: 0,
    itemsUpdated: 0,
    errors: [],
  }

  const startTime = Date.now()

  // Create crawl log
  const logId = await createCrawlLog({
    source_id: source.id,
    status: 'running',
    user_agent: USER_AGENT,
  })

  try {
    // Determine if we need JavaScript rendering
    const usePlaywright = source.parser_config?.usePlaywright === true

    // Fetch the page
    console.log(`Fetching ${source.base_url}...`)
    const html = await fetchPage(source.base_url, usePlaywright)
    console.log(`Received ${html.length} bytes`)

    // Parse based on source type
    let signals: ListingSignalInsert[] = []

    switch (source.parser_template || source.source_type) {
      case 'vacancy_page':
        signals = await parseVacancyPage(html, source)
        break
      case 'announcement':
      case 'announcement_page':
        signals = await parseAnnouncementPage(html, source)
        break
      default:
        // Generic parsing - try vacancy page parser
        signals = await parseVacancyPage(html, source)
    }

    console.log(`Parsed ${signals.length} potential signals`)

    // Upsert each signal
    for (const signal of signals) {
      try {
        const upsertResult = await upsertListingSignal(signal)
        if (upsertResult) {
          result.itemsFound++
          if (upsertResult.isNew) {
            result.itemsNew++
          } else {
            result.itemsUpdated++
          }
        }
      } catch (error) {
        const msg = error instanceof Error ? error.message : 'Unknown error'
        result.errors.push(`Signal upsert error: ${msg}`)
      }
    }

    // Mark old signals as stale
    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - 7) // Signals not seen in 7 days
    const staleCount = await markStaleSignals(source.id, cutoffDate)
    if (staleCount > 0) {
      console.log(`Marked ${staleCount} signals as stale`)
    }

    // Update crawl log with success
    if (logId) {
      await updateCrawlLog(logId, {
        status: 'completed',
        completed_at: new Date().toISOString(),
        duration_ms: Date.now() - startTime,
        items_found: result.itemsFound,
        items_new: result.itemsNew,
        items_updated: result.itemsUpdated,
        items_unchanged: result.itemsFound - result.itemsNew - result.itemsUpdated,
        response_size_bytes: html.length,
      })
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    result.errors.push(errorMessage)

    // Update crawl log with failure
    if (logId) {
      await updateCrawlLog(logId, {
        status: 'failed',
        completed_at: new Date().toISOString(),
        duration_ms: Date.now() - startTime,
        error_message: errorMessage,
      })
    }

    throw error
  }

  return result
}

/**
 * Cleanup browser on exit
 */
export async function closeBrowser(): Promise<void> {
  if (browser) {
    await browser.close()
    browser = null
  }
}

// Cleanup on process exit
process.on('exit', async () => {
  await closeBrowser()
})

process.on('SIGINT', async () => {
  await closeBrowser()
  process.exit(0)
})

process.on('SIGTERM', async () => {
  await closeBrowser()
  process.exit(0)
})
