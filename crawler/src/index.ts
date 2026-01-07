/**
 * Nebraska Housing Crawler Worker
 *
 * This worker crawls approved web sources to discover housing availability signals.
 * It runs on a schedule and writes results to Supabase.
 *
 * Usage:
 *   npm run dev          - Watch mode for development
 *   npm run crawl        - Run once and exit
 *   npm start            - Production mode with scheduler
 */

import cron from 'node-cron'
import { createSupabaseClient, getApprovedSources, updateSourceStatus } from './db.js'
import { crawlSource } from './crawler.js'
import { checkRobotsTxt } from './compliance.js'

// Environment variables
const RUN_ONCE = process.argv.includes('--run-once')
const CRAWL_INTERVAL = process.env.CRAWL_INTERVAL || '0 */6 * * *' // Every 6 hours

interface CrawlResult {
  sourceId: string
  success: boolean
  itemsFound: number
  itemsNew: number
  error?: string
}

async function runCrawlCycle(): Promise<CrawlResult[]> {
  console.log('\n' + '='.repeat(60))
  console.log(`Starting crawl cycle at ${new Date().toISOString()}`)
  console.log('='.repeat(60) + '\n')

  const results: CrawlResult[] = []

  try {
    // Get all approved sources that are due for crawling
    const sources = await getApprovedSources()

    if (sources.length === 0) {
      console.log('No sources ready for crawling.')
      return results
    }

    console.log(`Found ${sources.length} source(s) to crawl.\n`)

    for (const source of sources) {
      console.log(`\n--- Crawling: ${source.name || source.domain} ---`)
      console.log(`URL: ${source.base_url}`)

      try {
        // Check robots.txt compliance
        if (!source.robots_txt_allows) {
          console.log('Checking robots.txt...')
          const allowed = await checkRobotsTxt(source.base_url)

          if (!allowed) {
            console.log('❌ Crawling blocked by robots.txt. Skipping.')
            await updateSourceStatus(source.id, {
              robots_txt_allows: false,
              robots_checked_at: new Date().toISOString(),
            })
            results.push({
              sourceId: source.id,
              success: false,
              itemsFound: 0,
              itemsNew: 0,
              error: 'Blocked by robots.txt',
            })
            continue
          }

          await updateSourceStatus(source.id, {
            robots_txt_allows: true,
            robots_checked_at: new Date().toISOString(),
          })
        }

        // Crawl the source
        const crawlResult = await crawlSource(source)

        console.log(`✓ Found ${crawlResult.itemsFound} signals (${crawlResult.itemsNew} new)`)

        // Update source status
        await updateSourceStatus(source.id, {
          last_crawl_at: new Date().toISOString(),
          last_success_at: new Date().toISOString(),
          consecutive_failures: 0,
          next_crawl_at: getNextCrawlTime(source.crawl_frequency_hours),
        })

        results.push({
          sourceId: source.id,
          success: true,
          itemsFound: crawlResult.itemsFound,
          itemsNew: crawlResult.itemsNew,
        })
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error'
        console.error(`❌ Error crawling ${source.domain}: ${errorMessage}`)

        // Update failure status
        await updateSourceStatus(source.id, {
          last_crawl_at: new Date().toISOString(),
          last_error: errorMessage,
          consecutive_failures: (source.consecutive_failures || 0) + 1,
          next_crawl_at: getNextCrawlTime(source.crawl_frequency_hours),
        })

        results.push({
          sourceId: source.id,
          success: false,
          itemsFound: 0,
          itemsNew: 0,
          error: errorMessage,
        })
      }

      // Rate limiting between sources
      await sleep(2000)
    }
  } catch (error) {
    console.error('Critical error in crawl cycle:', error)
  }

  // Summary
  console.log('\n' + '='.repeat(60))
  console.log('Crawl Cycle Summary')
  console.log('='.repeat(60))
  console.log(`Total sources: ${results.length}`)
  console.log(`Successful: ${results.filter((r) => r.success).length}`)
  console.log(`Failed: ${results.filter((r) => !r.success).length}`)
  console.log(`Total signals found: ${results.reduce((sum, r) => sum + r.itemsFound, 0)}`)
  console.log(`New signals: ${results.reduce((sum, r) => sum + r.itemsNew, 0)}`)
  console.log('='.repeat(60) + '\n')

  return results
}

function getNextCrawlTime(frequencyHours: number): string {
  const next = new Date()
  next.setHours(next.getHours() + frequencyHours)
  return next.toISOString()
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function main() {
  console.log('Nebraska Housing Crawler')
  console.log('========================\n')

  // Verify Supabase connection
  const supabase = createSupabaseClient()
  if (!supabase) {
    console.error('Error: Supabase not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.')
    process.exit(1)
  }

  if (RUN_ONCE) {
    console.log('Running single crawl cycle...\n')
    await runCrawlCycle()
    console.log('Done.')
    process.exit(0)
  }

  // Schedule recurring crawls
  console.log(`Scheduling crawl job: ${CRAWL_INTERVAL}`)
  console.log('Crawler is running. Press Ctrl+C to stop.\n')

  // Run immediately on start
  await runCrawlCycle()

  // Then schedule recurring
  cron.schedule(CRAWL_INTERVAL, async () => {
    await runCrawlCycle()
  })
}

main().catch((error) => {
  console.error('Fatal error:', error)
  process.exit(1)
})
