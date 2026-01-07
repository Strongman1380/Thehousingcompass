import { useState, useEffect } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  MagnifyingGlass,
  Phone,
  Globe,
  MapPin,
  Warning,
  ArrowSquareOut,
  Clock,
  CheckCircle,
  XCircle,
  Question,
  House,
  CalendarBlank,
} from '@phosphor-icons/react'
import { getListingSignals, getRecentSignals } from '@/lib/queries'
import { isSupabaseConfigured } from '@/lib/supabase'
import { SIGNAL_TYPE_LABELS, NEBRASKA_CITIES } from '@/lib/constants'
import { formatDistanceToNow } from 'date-fns'
import type { ListingSignal, SignalType } from '@/lib/types'

// Mock data for development
const MOCK_SIGNALS: ListingSignal[] = [
  {
    id: '1',
    source_id: '1',
    signal_type: 'vacancy',
    title: '2BR Apartment Available',
    content_excerpt: 'Newly renovated 2 bedroom apartment available immediately. Income restrictions apply.',
    beds: 2,
    rent: 850,
    rent_text: '$850/month',
    city: 'Omaha',
    address: '123 Main St',
    source_url: 'https://www.ohauthority.org/vacancies',
    first_seen_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    last_seen_at: new Date().toISOString(),
    last_checked_at: new Date().toISOString(),
    raw_hash: 'abc123',
    confidence_score: 0.85,
    is_verified: false,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '2',
    source_id: '2',
    signal_type: 'waitlist_open',
    title: 'Section 8 Waitlist Now Open',
    content_excerpt: 'Lincoln Housing Authority is accepting applications for the Housing Choice Voucher program through March 15.',
    city: 'Lincoln',
    source_url: 'https://www.l-housing.com/news',
    first_seen_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    last_seen_at: new Date().toISOString(),
    last_checked_at: new Date().toISOString(),
    raw_hash: 'def456',
    confidence_score: 0.95,
    is_verified: true,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '3',
    source_id: '1',
    signal_type: 'vacancy',
    title: '1BR Senior Housing',
    content_excerpt: 'One bedroom apartment for seniors 62+. Close to bus line and medical facilities.',
    beds: 1,
    rent: 650,
    rent_text: '$650/month (income-based)',
    city: 'Omaha',
    source_url: 'https://www.ohauthority.org/senior',
    first_seen_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    last_seen_at: new Date().toISOString(),
    last_checked_at: new Date().toISOString(),
    raw_hash: 'ghi789',
    confidence_score: 0.75,
    is_verified: false,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '4',
    source_id: '3',
    signal_type: 'call_for_availability',
    title: 'Grand Island Apartments',
    content_excerpt: 'Affordable family housing. Units may be available - call for current availability.',
    city: 'Grand Island',
    source_url: 'https://www.grandislandhousing.com',
    first_seen_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    last_seen_at: new Date().toISOString(),
    last_checked_at: new Date().toISOString(),
    raw_hash: 'jkl012',
    confidence_score: 0.60,
    is_verified: false,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
]

const SIGNAL_TYPE_OPTIONS: SignalType[] = [
  'vacancy',
  'waitlist_open',
  'waitlist_closed',
  'application_window',
  'call_for_availability',
]

const getSignalIcon = (type: SignalType) => {
  switch (type) {
    case 'vacancy':
      return House
    case 'waitlist_open':
      return CheckCircle
    case 'waitlist_closed':
      return XCircle
    case 'application_window':
      return CalendarBlank
    case 'call_for_availability':
      return Question
    default:
      return Warning
  }
}

const getSignalColor = (type: SignalType) => {
  switch (type) {
    case 'vacancy':
      return 'bg-green-500/10 text-green-600 border-green-200'
    case 'waitlist_open':
      return 'bg-blue-500/10 text-blue-600 border-blue-200'
    case 'waitlist_closed':
      return 'bg-red-500/10 text-red-600 border-red-200'
    case 'application_window':
      return 'bg-purple-500/10 text-purple-600 border-purple-200'
    case 'call_for_availability':
      return 'bg-orange-500/10 text-orange-600 border-orange-200'
    default:
      return 'bg-gray-500/10 text-gray-600 border-gray-200'
  }
}

const getConfidenceLabel = (score: number) => {
  if (score >= 0.8) return { label: 'High', color: 'text-green-600' }
  if (score >= 0.6) return { label: 'Medium', color: 'text-yellow-600' }
  return { label: 'Low', color: 'text-red-600' }
}

export default function Signals() {
  const [signals, setSignals] = useState<ListingSignal[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedCity, setSelectedCity] = useState('')
  const [selectedType, setSelectedType] = useState<SignalType | ''>('')

  useEffect(() => {
    loadSignals()
  }, [selectedCity, selectedType])

  const loadSignals = async () => {
    setIsLoading(true)
    try {
      if (isSupabaseConfigured()) {
        const result = await getListingSignals({
          city: selectedCity || undefined,
          signal_types: selectedType ? [selectedType] : undefined,
        })
        setSignals(result.data)
      } else {
        await new Promise((r) => setTimeout(r, 500))
        let filtered = [...MOCK_SIGNALS]
        if (selectedCity) {
          filtered = filtered.filter((s) => s.city === selectedCity)
        }
        if (selectedType) {
          filtered = filtered.filter((s) => s.signal_type === selectedType)
        }
        setSignals(filtered)
      }
    } catch (error) {
      console.error('Error loading signals:', error)
      setSignals(MOCK_SIGNALS)
    } finally {
      setIsLoading(false)
    }
  }

  const clearFilters = () => {
    setSelectedCity('')
    setSelectedType('')
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
          <Warning size={32} weight="duotone" className="text-primary" />
          Availability Signals
        </h1>
        <p className="text-muted-foreground mt-2">
          Recent housing availability updates from across Nebraska. These are signals discovered
          from public sources - always verify directly with the provider.
        </p>
      </div>

      {/* Important Disclaimer */}
      <Card className="bg-amber-50 border-amber-200 dark:bg-amber-950/20 dark:border-amber-800">
        <CardContent className="py-4">
          <div className="flex items-start gap-3">
            <Warning size={24} className="text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <strong className="text-amber-800 dark:text-amber-200">Important:</strong>
              <span className="text-amber-700 dark:text-amber-300 ml-1">
                These signals are collected from public web sources and may not reflect current
                availability. Units may already be filled. Always contact the provider directly
                to verify availability before visiting or applying.
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <Select value={selectedCity} onValueChange={setSelectedCity}>
              <SelectTrigger className="w-full sm:w-[200px]">
                <SelectValue placeholder="Filter by city" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Cities</SelectItem>
                {NEBRASKA_CITIES.map((city) => (
                  <SelectItem key={city} value={city}>
                    {city}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={selectedType}
              onValueChange={(v) => setSelectedType(v as SignalType | '')}
            >
              <SelectTrigger className="w-full sm:w-[200px]">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Types</SelectItem>
                {SIGNAL_TYPE_OPTIONS.map((type) => (
                  <SelectItem key={type} value={type}>
                    {SIGNAL_TYPE_LABELS[type]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {(selectedCity || selectedType) && (
              <Button variant="ghost" onClick={clearFilters}>
                Clear Filters
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {isLoading
            ? 'Loading...'
            : `${signals.length} signal${signals.length !== 1 ? 's' : ''} found`}
        </p>
        {!isSupabaseConfigured() && (
          <Badge variant="outline" className="text-xs">
            Demo Mode
          </Badge>
        )}
      </div>

      {/* Signals List */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2 mt-2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-full mb-2" />
                <Skeleton className="h-4 w-2/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : signals.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Warning size={48} className="mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Signals Found</h3>
            <p className="text-muted-foreground mb-4">
              No availability signals match your filters. Try adjusting your criteria or check
              back later.
            </p>
            <Button variant="outline" onClick={clearFilters}>
              Clear Filters
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {signals.map((signal) => {
            const SignalIcon = getSignalIcon(signal.signal_type)
            const confidence = getConfidenceLabel(signal.confidence_score)

            return (
              <Card key={signal.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${getSignalColor(signal.signal_type)}`}
                      >
                        <SignalIcon size={20} />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{signal.title || 'Housing Signal'}</CardTitle>
                        <CardDescription className="flex items-center gap-2 mt-1">
                          <MapPin size={14} />
                          {signal.city || 'Nebraska'}
                          {signal.address && ` - ${signal.address}`}
                        </CardDescription>
                      </div>
                    </div>
                    <Badge className={getSignalColor(signal.signal_type)}>
                      {SIGNAL_TYPE_LABELS[signal.signal_type]}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {signal.content_excerpt && (
                    <p className="text-sm text-muted-foreground">{signal.content_excerpt}</p>
                  )}

                  {/* Unit Details */}
                  <div className="flex flex-wrap gap-2">
                    {signal.beds !== undefined && (
                      <Badge variant="outline">{signal.beds} BR</Badge>
                    )}
                    {signal.rent && (
                      <Badge variant="outline">${signal.rent}/mo</Badge>
                    )}
                    {signal.rent_text && !signal.rent && (
                      <Badge variant="outline">{signal.rent_text}</Badge>
                    )}
                  </div>

                  {/* Metadata */}
                  <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground pt-2 border-t">
                    <span className="flex items-center gap-1">
                      <Clock size={12} />
                      First seen {formatDistanceToNow(new Date(signal.first_seen_at))} ago
                    </span>
                    <span className={`flex items-center gap-1 ${confidence.color}`}>
                      Confidence: {confidence.label}
                    </span>
                    {signal.is_verified && (
                      <span className="flex items-center gap-1 text-green-600">
                        <CheckCircle size={12} />
                        Verified
                      </span>
                    )}
                  </div>

                  {/* Source Link */}
                  {signal.source_url && (
                    <a
                      href={signal.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block"
                    >
                      <Button variant="outline" size="sm" className="w-full mt-2">
                        <Globe size={16} className="mr-2" />
                        View Original Source
                        <ArrowSquareOut size={14} className="ml-auto" />
                      </Button>
                    </a>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
