import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Buildings,
  MagnifyingGlass,
  Compass,
  Warning,
  ArrowRight,
  Phone,
  MapPin,
  House,
  Users,
  ShieldCheck,
  Heart,
} from '@phosphor-icons/react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { NEBRASKA_COUNTIES } from '@/lib/constants'

const quickLinks = [
  {
    title: 'PHA Directory',
    description: 'Find your local Public Housing Authority',
    icon: Buildings,
    href: '/pha',
    color: 'bg-blue-500/10 text-blue-600',
  },
  {
    title: 'Resource Search',
    description: 'Search housing programs and services',
    icon: MagnifyingGlass,
    href: '/resources',
    color: 'bg-green-500/10 text-green-600',
  },
  {
    title: 'Get Guidance',
    description: 'Find programs that match your situation',
    icon: Compass,
    href: '/guidance',
    color: 'bg-purple-500/10 text-purple-600',
  },
  {
    title: 'Availability Signals',
    description: 'See recent housing availability updates',
    icon: Warning,
    href: '/signals',
    color: 'bg-orange-500/10 text-orange-600',
  },
]

const eligibilityCategories = [
  { label: 'Homeless', icon: House, tag: 'homeless' },
  { label: 'Veterans', icon: ShieldCheck, tag: 'veteran' },
  { label: 'Families', icon: Users, tag: 'families' },
  { label: 'Disability', icon: Heart, tag: 'disability' },
]

export default function Home() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/resources?q=${encodeURIComponent(searchQuery)}`)
    }
  }

  const handleCountyClick = (county: string) => {
    navigate(`/resources?county=${encodeURIComponent(county)}`)
  }

  const handleCategoryClick = (tag: string) => {
    navigate(`/guidance?need=${encodeURIComponent(tag)}`)
  }

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="text-center py-8 sm:py-12">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight mb-4">
          Find Housing Help in Nebraska
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
          Navigate housing resources, connect with local agencies, and find programs
          that match your needs. We help you take the next step toward stable housing.
        </p>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="max-w-xl mx-auto">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <MagnifyingGlass
                size={20}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                type="text"
                placeholder="Search by city, county, or program type..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button type="submit">Search</Button>
          </div>
        </form>
      </section>

      {/* Quick Links */}
      <section>
        <h2 className="text-2xl font-semibold mb-6">Get Started</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickLinks.map((link) => (
            <Link key={link.href} to={link.href}>
              <Card className="h-full hover:shadow-md transition-shadow cursor-pointer group">
                <CardHeader className="pb-2">
                  <div
                    className={`w-12 h-12 rounded-lg flex items-center justify-center mb-2 ${link.color}`}
                  >
                    <link.icon size={24} />
                  </div>
                  <CardTitle className="text-lg flex items-center gap-2">
                    {link.title}
                    <ArrowRight
                      size={16}
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                    />
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>{link.description}</CardDescription>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* By Need */}
      <section>
        <h2 className="text-2xl font-semibold mb-4">Find Help By Situation</h2>
        <p className="text-muted-foreground mb-6">
          Select your situation to find relevant programs and resources.
        </p>
        <div className="flex flex-wrap gap-3">
          {eligibilityCategories.map((cat) => (
            <Button
              key={cat.tag}
              variant="outline"
              size="lg"
              className="gap-2"
              onClick={() => handleCategoryClick(cat.tag)}
            >
              <cat.icon size={20} />
              {cat.label}
            </Button>
          ))}
          <Link to="/guidance">
            <Button variant="secondary" size="lg" className="gap-2">
              More Options
              <ArrowRight size={16} />
            </Button>
          </Link>
        </div>
      </section>

      {/* By Location */}
      <section>
        <h2 className="text-2xl font-semibold mb-4">Browse by County</h2>
        <p className="text-muted-foreground mb-6">
          Nebraska has 93 counties. Select yours to find local resources.
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2">
          {/* Show major counties first */}
          {['Douglas', 'Lancaster', 'Sarpy', 'Hall', 'Buffalo', 'Dodge'].map((county) => (
            <Button
              key={county}
              variant="secondary"
              size="sm"
              className="justify-start"
              onClick={() => handleCountyClick(county)}
            >
              <MapPin size={14} className="mr-1" />
              {county}
            </Button>
          ))}
          <Link to="/pha">
            <Button variant="ghost" size="sm" className="w-full justify-start text-primary">
              View all counties
              <ArrowRight size={14} className="ml-1" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Emergency Resources */}
      <section className="bg-destructive/5 rounded-lg p-6 border border-destructive/20">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center flex-shrink-0">
            <Phone size={24} className="text-destructive" />
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-2">Need Immediate Help?</h3>
            <p className="text-muted-foreground mb-4">
              If you're experiencing homelessness tonight or facing an emergency housing situation,
              these resources can help:
            </p>
            <div className="flex flex-wrap gap-3">
              <Badge variant="outline" className="text-sm py-1.5 px-3">
                <Phone size={14} className="mr-1" />
                Nebraska 211 - Dial 211
              </Badge>
              <Badge variant="outline" className="text-sm py-1.5 px-3">
                <Phone size={14} className="mr-1" />
                Omaha Shelters: (402) 444-5000
              </Badge>
              <Link to="/guidance?need=homeless">
                <Badge className="text-sm py-1.5 px-3 cursor-pointer">
                  Find Emergency Shelter
                  <ArrowRight size={14} className="ml-1" />
                </Badge>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Disclaimer */}
      <section className="text-center text-sm text-muted-foreground border-t pt-8">
        <p className="max-w-2xl mx-auto">
          <strong>Disclaimer:</strong> This platform provides navigation assistance to help you find
          housing resources. We do not guarantee housing placement or program acceptance. Availability
          changes frequently - always verify directly with the provider. This is not a substitute for
          professional housing counseling.
        </p>
      </section>
    </div>
  )
}
