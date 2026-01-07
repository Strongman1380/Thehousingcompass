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
  EnvelopeSimple,
  Globe,
  MapPin,
  Buildings,
  ArrowSquareOut,
} from '@phosphor-icons/react'
import { getPHAs, getAllPHAs } from '@/lib/queries'
import { isSupabaseConfigured } from '@/lib/supabase'
import { NEBRASKA_COUNTIES } from '@/lib/constants'
import type { Organization, PHASearchFilters } from '@/lib/types'

// Mock data for development when Supabase is not configured
const MOCK_PHAS: Organization[] = [
  {
    id: '1',
    name: 'Omaha Housing Authority',
    formal_name: 'Housing Authority of the City of Omaha',
    type: 'PHA',
    address: '540 S 27th Street',
    city: 'Omaha',
    state: 'NE',
    zip_code: '68105',
    phone: '(402) 444-6900',
    website_url: 'https://www.ohauthority.org',
    service_area_counties: ['Douglas'],
    service_area_cities: ['Omaha'],
    statewide: false,
    pha_code: 'NE001',
    source_attribution: 'HUD PHA Contact Report',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    is_active: true,
  },
  {
    id: '2',
    name: 'Lincoln Housing Authority',
    formal_name: 'Lincoln Housing Authority',
    type: 'PHA',
    address: '5700 R Street',
    city: 'Lincoln',
    state: 'NE',
    zip_code: '68505',
    phone: '(402) 434-5500',
    website_url: 'https://www.l-housing.com',
    service_area_counties: ['Lancaster'],
    service_area_cities: ['Lincoln'],
    statewide: false,
    pha_code: 'NE002',
    source_attribution: 'HUD PHA Contact Report',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    is_active: true,
  },
  {
    id: '3',
    name: 'Grand Island Housing Authority',
    formal_name: 'Housing Authority of the City of Grand Island',
    type: 'PHA',
    address: '122 S Pine Street',
    city: 'Grand Island',
    state: 'NE',
    zip_code: '68801',
    phone: '(308) 385-5310',
    website_url: 'https://www.grandislandhousing.com',
    service_area_counties: ['Hall'],
    service_area_cities: ['Grand Island'],
    statewide: false,
    pha_code: 'NE003',
    source_attribution: 'HUD PHA Contact Report',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    is_active: true,
  },
  {
    id: '4',
    name: 'Bellevue Housing Authority',
    formal_name: 'Housing Authority of the City of Bellevue',
    type: 'PHA',
    address: '2711 Hancock Street',
    city: 'Bellevue',
    state: 'NE',
    zip_code: '68005',
    phone: '(402) 292-1337',
    website_url: 'https://www.bellevuenehousing.org',
    service_area_counties: ['Sarpy'],
    service_area_cities: ['Bellevue', 'Papillion', 'La Vista'],
    statewide: false,
    pha_code: 'NE080',
    source_attribution: 'HUD PHA Contact Report',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    is_active: true,
  },
]

export default function PHADirectory() {
  const [phas, setPhas] = useState<Organization[]>([])
  const [filteredPhas, setFilteredPhas] = useState<Organization[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCounty, setSelectedCounty] = useState<string>('')

  useEffect(() => {
    loadPHAs()
  }, [])

  useEffect(() => {
    filterPHAs()
  }, [phas, searchQuery, selectedCounty])

  const loadPHAs = async () => {
    setIsLoading(true)
    try {
      if (isSupabaseConfigured()) {
        const data = await getAllPHAs()
        setPhas(data)
      } else {
        // Use mock data in development
        await new Promise((r) => setTimeout(r, 500)) // Simulate loading
        setPhas(MOCK_PHAS)
      }
    } catch (error) {
      console.error('Error loading PHAs:', error)
      setPhas(MOCK_PHAS) // Fallback to mock data
    } finally {
      setIsLoading(false)
    }
  }

  const filterPHAs = () => {
    let filtered = [...phas]

    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (pha) =>
          pha.name.toLowerCase().includes(query) ||
          pha.city?.toLowerCase().includes(query) ||
          pha.formal_name?.toLowerCase().includes(query) ||
          pha.pha_code?.toLowerCase().includes(query)
      )
    }

    if (selectedCounty) {
      filtered = filtered.filter((pha) =>
        pha.service_area_counties.includes(selectedCounty)
      )
    }

    setFilteredPhas(filtered)
  }

  const clearFilters = () => {
    setSearchQuery('')
    setSelectedCounty('')
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
          <Buildings size={32} weight="duotone" className="text-primary" />
          Public Housing Authority Directory
        </h1>
        <p className="text-muted-foreground mt-2">
          Find your local PHA to apply for public housing and Housing Choice Vouchers (Section 8).
          Nebraska has 50+ PHAs serving communities across the state.
        </p>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <MagnifyingGlass
                size={20}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                type="text"
                placeholder="Search by name, city, or PHA code..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={selectedCounty} onValueChange={setSelectedCounty}>
              <SelectTrigger className="w-full sm:w-[200px]">
                <SelectValue placeholder="Filter by county" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Counties</SelectItem>
                {NEBRASKA_COUNTIES.map((county) => (
                  <SelectItem key={county} value={county}>
                    {county} County
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {(searchQuery || selectedCounty) && (
              <Button variant="ghost" onClick={clearFilters}>
                Clear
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
            : `${filteredPhas.length} PHA${filteredPhas.length !== 1 ? 's' : ''} found`}
        </p>
        {!isSupabaseConfigured() && (
          <Badge variant="outline" className="text-xs">
            Demo Mode - Configure Supabase for live data
          </Badge>
        )}
      </div>

      {/* PHA Cards */}
      {isLoading ? (
        <div className="grid md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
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
      ) : filteredPhas.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Buildings size={48} className="mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No PHAs Found</h3>
            <p className="text-muted-foreground mb-4">
              Try adjusting your search or filter criteria.
            </p>
            <Button variant="outline" onClick={clearFilters}>
              Clear Filters
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {filteredPhas.map((pha) => (
            <Card key={pha.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{pha.name}</CardTitle>
                    {pha.formal_name && pha.formal_name !== pha.name && (
                      <CardDescription className="text-xs mt-1">
                        {pha.formal_name}
                      </CardDescription>
                    )}
                  </div>
                  {pha.pha_code && (
                    <Badge variant="secondary" className="text-xs">
                      {pha.pha_code}
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {/* Location */}
                <div className="flex items-start gap-2 text-sm">
                  <MapPin size={16} className="text-muted-foreground mt-0.5 flex-shrink-0" />
                  <div>
                    {pha.address && <div>{pha.address}</div>}
                    <div>
                      {pha.city}, {pha.state} {pha.zip_code}
                    </div>
                  </div>
                </div>

                {/* Contact Info */}
                <div className="flex flex-wrap gap-2">
                  {pha.phone && (
                    <a
                      href={`tel:${pha.phone.replace(/\D/g, '')}`}
                      className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
                    >
                      <Phone size={14} />
                      {pha.phone}
                    </a>
                  )}
                  {pha.email && (
                    <a
                      href={`mailto:${pha.email}`}
                      className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
                    >
                      <EnvelopeSimple size={14} />
                      Email
                    </a>
                  )}
                </div>

                {/* Service Area */}
                {pha.service_area_counties.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {pha.service_area_counties.map((county) => (
                      <Badge key={county} variant="outline" className="text-xs">
                        {county} County
                      </Badge>
                    ))}
                  </div>
                )}

                {/* Website Button */}
                {pha.website_url && (
                  <a
                    href={pha.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block"
                  >
                    <Button variant="outline" size="sm" className="w-full mt-2">
                      <Globe size={16} className="mr-2" />
                      Visit Website
                      <ArrowSquareOut size={14} className="ml-auto" />
                    </Button>
                  </a>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Info Section */}
      <Card className="bg-muted/50">
        <CardContent className="py-6">
          <h3 className="font-semibold mb-2">About Public Housing Authorities</h3>
          <p className="text-sm text-muted-foreground mb-4">
            PHAs are local agencies that manage public housing and the Housing Choice Voucher
            (Section 8) program. Each PHA serves a specific geographic area and maintains its
            own waitlist.
          </p>
          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <div>
              <strong className="block mb-1">To Apply:</strong>
              <ul className="list-disc list-inside text-muted-foreground space-y-1">
                <li>Contact your local PHA directly</li>
                <li>Ask if the waitlist is open</li>
                <li>Gather required documents</li>
                <li>Submit application in person or online</li>
              </ul>
            </div>
            <div>
              <strong className="block mb-1">Common Requirements:</strong>
              <ul className="list-disc list-inside text-muted-foreground space-y-1">
                <li>Photo ID for all adults</li>
                <li>Social Security cards</li>
                <li>Income verification</li>
                <li>Birth certificates for children</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
