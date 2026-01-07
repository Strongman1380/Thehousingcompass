/**
 * Compliance utilities for ethical web crawling
 *
 * - robots.txt checking
 * - Rate limiting
 * - User-agent identification
 */

import robotsParser from 'robots-parser'

// Our crawler user agent
export const USER_AGENT = 'NebraskaHousingNavigator/1.0 (+https://nebraska-housing.example.com/about)'

// Rate limiting state
const domainLastRequest: Map<string, number> = new Map()

// Default delay between requests to the same domain (ms)
const DEFAULT_CRAWL_DELAY = 3000 // 3 seconds
const MIN_CRAWL_DELAY = 2000 // 2 seconds minimum
const MAX_CRAWL_DELAY = 10000 // 10 seconds maximum

/**
 * Check if robots.txt allows crawling the given URL
 */
export async function checkRobotsTxt(url: string): Promise<boolean> {
  try {
    const urlObj = new URL(url)
    const robotsUrl = `${urlObj.protocol}//${urlObj.host}/robots.txt`

    const response = await fetch(robotsUrl, {
      headers: {
        'User-Agent': USER_AGENT,
      },
    })

    if (!response.ok) {
      // If robots.txt doesn't exist or errors, assume allowed
      if (response.status === 404) {
        return true
      }
      console.warn(`robots.txt returned ${response.status} for ${robotsUrl}`)
      return true
    }

    const robotsTxt = await response.text()
    const robots = robotsParser(robotsUrl, robotsTxt)

    // Check if our user agent is allowed to crawl the path
    const isAllowed = robots.isAllowed(url, USER_AGENT)

    // Also check crawl delay
    const crawlDelay = robots.getCrawlDelay(USER_AGENT)
    if (crawlDelay) {
      console.log(`robots.txt specifies crawl-delay: ${crawlDelay}s for ${urlObj.host}`)
    }

    return isAllowed !== false // undefined or true means allowed
  } catch (error) {
    console.error('Error checking robots.txt:', error)
    // On error, assume allowed but log it
    return true
  }
}

/**
 * Get the recommended crawl delay for a domain
 */
export async function getCrawlDelay(url: string): Promise<number> {
  try {
    const urlObj = new URL(url)
    const robotsUrl = `${urlObj.protocol}//${urlObj.host}/robots.txt`

    const response = await fetch(robotsUrl, {
      headers: {
        'User-Agent': USER_AGENT,
      },
    })

    if (!response.ok) {
      return DEFAULT_CRAWL_DELAY
    }

    const robotsTxt = await response.text()
    const robots = robotsParser(robotsUrl, robotsTxt)

    const crawlDelay = robots.getCrawlDelay(USER_AGENT)
    if (crawlDelay) {
      // Convert to ms and enforce min/max
      const delayMs = crawlDelay * 1000
      return Math.max(MIN_CRAWL_DELAY, Math.min(MAX_CRAWL_DELAY, delayMs))
    }

    return DEFAULT_CRAWL_DELAY
  } catch (error) {
    return DEFAULT_CRAWL_DELAY
  }
}

/**
 * Wait for rate limiting before making a request to a domain
 * Adds jitter to avoid predictable patterns
 */
export async function waitForRateLimit(domain: string): Promise<void> {
  const lastRequest = domainLastRequest.get(domain)
  const now = Date.now()

  if (lastRequest) {
    const elapsed = now - lastRequest
    const delay = DEFAULT_CRAWL_DELAY + Math.random() * 1000 // Add 0-1s jitter

    if (elapsed < delay) {
      const waitTime = delay - elapsed
      console.log(`Rate limiting: waiting ${Math.round(waitTime)}ms for ${domain}`)
      await new Promise((resolve) => setTimeout(resolve, waitTime))
    }
  }

  domainLastRequest.set(domain, Date.now())
}

/**
 * Check if a URL is safe to crawl (not a login, payment, or admin page)
 */
export function isSafeUrl(url: string): boolean {
  const urlLower = url.toLowerCase()

  // Skip sensitive paths
  const sensitivePatterns = [
    '/login',
    '/signin',
    '/auth',
    '/admin',
    '/payment',
    '/checkout',
    '/cart',
    '/account',
    '/password',
    '/reset',
    '/api/',
    '/graphql',
    '.json',
    '.xml',
    '.pdf',
  ]

  for (const pattern of sensitivePatterns) {
    if (urlLower.includes(pattern)) {
      return false
    }
  }

  return true
}

/**
 * Normalize a URL for comparison
 */
export function normalizeUrl(url: string): string {
  try {
    const urlObj = new URL(url)

    // Remove trailing slashes
    let pathname = urlObj.pathname.replace(/\/+$/, '')
    if (!pathname) pathname = '/'

    // Remove common tracking parameters
    const paramsToRemove = ['utm_source', 'utm_medium', 'utm_campaign', 'ref', 'fbclid', 'gclid']
    for (const param of paramsToRemove) {
      urlObj.searchParams.delete(param)
    }

    // Sort remaining params for consistent comparison
    urlObj.searchParams.sort()

    return `${urlObj.protocol}//${urlObj.host}${pathname}${urlObj.search}`
  } catch {
    return url
  }
}

/**
 * Get domain from URL
 */
export function getDomain(url: string): string {
  try {
    return new URL(url).hostname
  } catch {
    return url
  }
}

/**
 * Validate that a URL is a proper HTTP(S) URL
 */
export function isValidHttpUrl(url: string): boolean {
  try {
    const urlObj = new URL(url)
    return urlObj.protocol === 'http:' || urlObj.protocol === 'https:'
  } catch {
    return false
  }
}
