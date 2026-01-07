import { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import {
  MagnifyingGlass,
  Phone,
  Globe,
  MapPin,
  Buildings,
  ArrowSquareOut,
  Funnel,
  X,
} from '@phosphor-icons/react'
import { searchOrganizations, searchPrograms } from '@/lib/queries'
import { isSupabaseConfigured } from '@/lib/supabase'
import {
  NEBRASKA_COUNTIES,
  PROGRAM_CATEGORY_LABELS,
  ELIGIBILITY_TAG_LABELS,
} from '@/lib/constants'
import type { Organization, Program, ProgramCategory, EligibilityTag } from '@/lib/types'

// Mock data for development
const MOCK_PROGRAMS: (Program & { organization?: Organization })[] = [
  {
    id: '1',
    org_id: '1',
    name: 'Public Housing Program',
    description: 'Affordable housing units owned and operated by the Omaha Housing Authority.',
    category: 'public_housing',
    eligibility_tags: ['low_income', 'families', 'elderly', 'disability'],
    eligibility_description: 'Must meet income limits based on family size.',
    intake_requirements: ['Photo ID', 'Social Security cards', 'Proof of income'],
    how_to_apply: 'Visit our office or apply online at ohauthority.org',
    counties_served: ['Douglas'],
    cities_served: ['Omaha'],
    statewide: false,
    has_waitlist: true,
    waitlist_status: 'open',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    is_active: true,
    organization: {
      id: '1',
      name: 'Omaha Housing Authority',
      type: 'PHA',
      city: 'Omaha',
      state: 'NE',
      phone: '(402) 444-6900',
      website_url: 'https://www.ohauthority.org',
      service_area_counties: ['Douglas'],
      service_area_cities: ['Omaha'],
      statewide: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      is_active: true,
    },
  },
  {
    id: '2',
    org_id: '1',
    name: 'Housing Choice Voucher Program',
    description: 'Section 8 vouchers to help pay rent at private landlords.',
    category: 'voucher',
    eligibility_tags: ['very_low_income', 'families', 'elderly', 'disability'],
    eligibility_description: 'Income must be below 50% of Area Median Income.',
    intake_requirements: ['Photo ID', 'Social Security cards', 'Income verification'],
    how_to_apply: 'Apply when waitlist opens - check website for announcements.',
    counties_served: ['Douglas'],
    cities_served: ['Omaha'],
    statewide: false,
    has_waitlist: true,
    waitlist_status: 'closed',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    is_active: true,
    organization: {
      id: '1',
      name: 'Omaha Housing Authority',
      type: 'PHA',
      city: 'Omaha',
      state: 'NE',
      phone: '(402) 444-6900',
      website_url: 'https://www.ohauthority.org',
      service_area_counties: ['Douglas'],
      service_area_cities: ['Omaha'],
      statewide: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      is_active: true,
    },
  },
  {
    id: '3',
    org_id: '2',
    name: 'Emergency Rental Assistance',
    description: 'Short-term rental assistance for families facing eviction.',
    category: 'rental_assistance',
    eligibility_tags: ['low_income', 'at_risk_homeless', 'families'],
    eligibility_description: 'Must be behind on rent and at risk of eviction.',
    intake_requirements: ['Photo ID', 'Lease agreement', 'Eviction notice', 'Income verification'],
    how_to_apply: 'Call 211 for intake screening.',
    counties_served: [],
    cities_served: [],
    statewide: true,
    has_waitlist: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    is_active: true,
    organization: {
      id: '2',
      name: 'Nebraska 211',
      type: 'Nonprofit',
      city: 'Omaha',
      state: 'NE',
      phone: '211',
      website_url: 'https://www.ne211.org',
      service_area_counties: [],
      service_area_cities: [],
      statewide: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      is_active: true,
    },
  },
]

const CATEGORY_OPTIONS: ProgramCategory[] = [
  'public_housing',
  'voucher',
  'rental_assistance',
  'shelter',
  'transitional',
  'supportive',
  'deposit_help',
]

const ELIGIBILITY_OPTIONS: EligibilityTag[] = [
  'homeless',
  'at_risk_homeless',
  'families',
  'veteran',
  'disability',
  'elderly',
  'reentry',
  'youth',
]

export default function Resources() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [programs, setPrograms] = useState<(Program & { organization?: Organization })[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '')
  const [selectedCounty, setSelectedCounty] = useState(searchParams.get('county') || '')
  const [selectedCategories, setSelectedCategories] = useState<ProgramCategory[]>([])
  const [selectedTags, setSelectedTags] = useState<EligibilityTag[]>([])

  useEffect(() => {
    loadPrograms()
  }, [searchQuery, selectedCounty, selectedCategories, selectedTags])

  const loadPrograms = async () => {
    setIsLoading(true)
    try {
      if (isSupabaseConfigured()) {
        const result = await searchPrograms({
          query: searchQuery,
          county: selectedCounty,
          categories: selectedCategories,
          eligibility_tags: selectedTags,
        })
        setPrograms(result.data)
      } else {
        await new Promise((r) => setTimeout(r, 500))
        // Filter mock data
        let filtered = [...MOCK_PROGRAMS]
        if (searchQuery) {
          const q = searchQuery.toLowerCase()
          filtered = filtered.filter(
            (p) =>
              p.name.toLowerCase().includes(q) ||
              p.description?.toLowerCase().includes(q) ||
              p.organization?.name.toLowerCase().includes(q)
          )
        }
        if (selectedCounty) {
          filtered = filtered.filter(
            (p) => p.statewide || p.counties_served.includes(selectedCounty)
          )
        }
        if (selectedCategories.length > 0) {
          filtered = filtered.filter((p) => selectedCategories.includes(p.category))
        }
        if (selectedTags.length > 0) {
          filtered = filtered.filter((p) =>
            p.eligibility_tags.some((t) => selectedTags.includes(t))
          )
        }
        setPrograms(filtered)
      }
    } catch (error) {
      console.error('Error loading programs:', error)
      setPrograms(MOCK_PROGRAMS)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCategoryToggle = (category: ProgramCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category]
    )
  }

  const handleTagToggle = (tag: EligibilityTag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    )
  }

  const clearFilters = () => {
    setSearchQuery('')
    setSelectedCounty('')
    setSelectedCategories([])
    setSelectedTags([])
    setSearchParams({})
  }

  const activeFiltersCount =
    (searchQuery ? 1 : 0) +
    (selectedCounty ? 1 : 0) +
    selectedCategories.length +
    selectedTags.length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
          <MagnifyingGlass size={32} weight="duotone" className="text-primary" />
          Housing Resources
        </h1>
        <p className="text-muted-foreground mt-2">
          Search housing programs and services across Nebraska. Find rental assistance,
          public housing, shelters, and more.
        </p>
      </div>

      <div className="grid lg:grid-cols-[300px_1fr] gap-6">
        {/* Filters Sidebar */}
        <aside className="space-y-6">
          <Card>
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Funnel size={20} />
                  Filters
                </CardTitle>
                {activeFiltersCount > 0 && (
                  <Button variant="ghost" size="sm" onClick={clearFilters}>
                    Clear ({activeFiltersCount})
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Search */}
              <div>
                <Label className="text-sm font-medium mb-2 block">Search</Label>
                <div className="relative">
                  <MagnifyingGlass
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  />
                  <Input
                    type="text"
                    placeholder="Program name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>

              {/* County */}
              <div>
                <Label className="text-sm font-medium mb-2 block">County</Label>
                <Select value={selectedCounty} onValueChange={setSelectedCounty}>
                  <SelectTrigger>
                    <SelectValue placeholder="All counties" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Counties</SelectItem>
                    {NEBRASKA_COUNTIES.map((county) => (
                      <SelectItem key={county} value={county}>
                        {county}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Program Type */}
              <Accordion type="single" collapsible defaultValue="categories">
                <AccordionItem value="categories" className="border-none">
                  <AccordionTrigger className="text-sm font-medium py-2">
                    Program Type
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-2">
                      {CATEGORY_OPTIONS.map((category) => (
                        <div key={category} className="flex items-center gap-2">
                          <Checkbox
                            id={category}
                            checked={selectedCategories.includes(category)}
                            onCheckedChange={() => handleCategoryToggle(category)}
                          />
                          <Label htmlFor={category} className="text-sm cursor-pointer">
                            {PROGRAM_CATEGORY_LABELS[category]}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>

              {/* Eligibility */}
              <Accordion type="single" collapsible>
                <AccordionItem value="eligibility" className="border-none">
                  <AccordionTrigger className="text-sm font-medium py-2">
                    Eligibility
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-2">
                      {ELIGIBILITY_OPTIONS.map((tag) => (
                        <div key={tag} className="flex items-center gap-2">
                          <Checkbox
                            id={tag}
                            checked={selectedTags.includes(tag)}
                            onCheckedChange={() => handleTagToggle(tag)}
                          />
                          <Label htmlFor={tag} className="text-sm cursor-pointer">
                            {ELIGIBILITY_TAG_LABELS[tag]}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </CardContent>
          </Card>
        </aside>

        {/* Results */}
        <div className="space-y-4">
          {/* Results Count */}
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {isLoading
                ? 'Searching...'
                : `${programs.length} program${programs.length !== 1 ? 's' : ''} found`}
            </p>
            {!isSupabaseConfigured() && (
              <Badge variant="outline" className="text-xs">
                Demo Mode
              </Badge>
            )}
          </div>

          {/* Active Filters */}
          {activeFiltersCount > 0 && (
            <div className="flex flex-wrap gap-2">
              {searchQuery && (
                <Badge variant="secondary" className="gap-1">
                  Search: {searchQuery}
                  <X
                    size={14}
                    className="cursor-pointer"
                    onClick={() => setSearchQuery('')}
                  />
                </Badge>
              )}
              {selectedCounty && (
                <Badge variant="secondary" className="gap-1">
                  {selectedCounty} County
                  <X
                    size={14}
                    className="cursor-pointer"
                    onClick={() => setSelectedCounty('')}
                  />
                </Badge>
              )}
              {selectedCategories.map((cat) => (
                <Badge key={cat} variant="secondary" className="gap-1">
                  {PROGRAM_CATEGORY_LABELS[cat]}
                  <X
                    size={14}
                    className="cursor-pointer"
                    onClick={() => handleCategoryToggle(cat)}
                  />
                </Badge>
              ))}
              {selectedTags.map((tag) => (
                <Badge key={tag} variant="secondary" className="gap-1">
                  {ELIGIBILITY_TAG_LABELS[tag]}
                  <X
                    size={14}
                    className="cursor-pointer"
                    onClick={() => handleTagToggle(tag)}
                  />
                </Badge>
              ))}
            </div>
          )}

          {/* Program Cards */}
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
          ) : programs.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <MagnifyingGlass size={48} className="mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Programs Found</h3>
                <p className="text-muted-foreground mb-4">
                  Try adjusting your filters or search terms.
                </p>
                <Button variant="outline" onClick={clearFilters}>
                  Clear All Filters
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {programs.map((program) => (
                <Card key={program.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <CardTitle className="text-lg">{program.name}</CardTitle>
                        {program.organization && (
                          <CardDescription className="flex items-center gap-1 mt-1">
                            <Buildings size={14} />
                            {program.organization.name}
                          </CardDescription>
                        )}
                      </div>
                      <div className="flex flex-col gap-1">
                        <Badge>{PROGRAM_CATEGORY_LABELS[program.category]}</Badge>
                        {program.waitlist_status && (
                          <Badge
                            variant={
                              program.waitlist_status === 'open' ? 'default' : 'secondary'
                            }
                            className="text-xs"
                          >
                            Waitlist: {program.waitlist_status}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {program.description && (
                      <p className="text-sm text-muted-foreground">{program.description}</p>
                    )}

                    {/* Eligibility Tags */}
                    <div className="flex flex-wrap gap-1">
                      {program.eligibility_tags.slice(0, 5).map((tag) => (
                        <Badge key={tag} variant="outline" className="text-xs">
                          {ELIGIBILITY_TAG_LABELS[tag]}
                        </Badge>
                      ))}
                      {program.eligibility_tags.length > 5 && (
                        <Badge variant="outline" className="text-xs">
                          +{program.eligibility_tags.length - 5} more
                        </Badge>
                      )}
                    </div>

                    {/* Location */}
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPin size={14} />
                      {program.statewide ? (
                        <span>Statewide</span>
                      ) : (
                        <span>
                          {program.counties_served.slice(0, 3).join(', ')}
                          {program.counties_served.length > 3 &&
                            ` +${program.counties_served.length - 3} more`}
                        </span>
                      )}
                    </div>

                    {/* Contact */}
                    {program.organization && (
                      <div className="flex flex-wrap gap-3 pt-2 border-t">
                        {program.organization.phone && (
                          <a
                            href={`tel:${program.organization.phone.replace(/\D/g, '')}`}
                            className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
                          >
                            <Phone size={14} />
                            {program.organization.phone}
                          </a>
                        )}
                        {program.organization.website_url && (
                          <a
                            href={program.organization.website_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
                          >
                            <Globe size={14} />
                            Website
                            <ArrowSquareOut size={12} />
                          </a>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
