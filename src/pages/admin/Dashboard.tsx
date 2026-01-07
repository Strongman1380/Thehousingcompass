import { Link } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Buildings,
  Files,
  House,
  Warning,
  Globe,
  ArrowRight,
  Clock,
  CheckCircle,
  XCircle,
  Gear,
} from '@phosphor-icons/react'
import { isSupabaseConfigured } from '@/lib/supabase'

export default function AdminDashboard() {
  const isConfigured = isSupabaseConfigured()

  const stats = [
    { label: 'Organizations', value: '50+', icon: Buildings },
    { label: 'Programs', value: '25+', icon: Files },
    { label: 'Properties', value: '100+', icon: House },
    { label: 'Signals', value: '15', icon: Warning },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Gear size={32} weight="duotone" className="text-primary" />
            Admin Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage data sources, review crawl status, and maintain the housing directory.
          </p>
        </div>
        {!isConfigured && (
          <Badge variant="destructive">Supabase Not Configured</Badge>
        )}
      </div>

      {/* Configuration Warning */}
      {!isConfigured && (
        <Card className="bg-amber-50 border-amber-200 dark:bg-amber-950/20 dark:border-amber-800">
          <CardContent className="py-4">
            <div className="flex items-start gap-3">
              <Warning size={24} className="text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-amber-800 dark:text-amber-200">
                  Database Not Connected
                </h3>
                <p className="text-sm text-amber-700 dark:text-amber-300 mt-1">
                  Set up your Supabase project and configure environment variables to enable
                  admin functionality.
                </p>
                <div className="mt-3">
                  <code className="text-xs bg-amber-100 dark:bg-amber-900/50 p-2 rounded block">
                    VITE_SUPABASE_URL=your-project-url
                    <br />
                    VITE_SUPABASE_ANON_KEY=your-anon-key
                  </code>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stats Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <stat.icon size={24} className="text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Admin Sections */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Source Management */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe size={20} />
              Source Management
            </CardTitle>
            <CardDescription>
              Manage web sources for availability signal discovery
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between py-2 border-b">
                <span className="flex items-center gap-2">
                  <CheckCircle size={16} className="text-green-600" />
                  Approved Sources
                </span>
                <Badge variant="secondary">5</Badge>
              </div>
              <div className="flex items-center justify-between py-2 border-b">
                <span className="flex items-center gap-2">
                  <Clock size={16} className="text-yellow-600" />
                  Pending Review
                </span>
                <Badge variant="secondary">3</Badge>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="flex items-center gap-2">
                  <XCircle size={16} className="text-red-600" />
                  Link-Only
                </span>
                <Badge variant="secondary">12</Badge>
              </div>
            </div>
            <Link to="/admin/sources">
              <Button className="w-full">
                Manage Sources
                <ArrowRight size={16} className="ml-2" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Crawl Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Warning size={20} />
              Crawler Status
            </CardTitle>
            <CardDescription>
              Monitor web discovery and signal extraction
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between py-2 border-b">
                <span>Last Crawl Run</span>
                <Badge variant="outline">2 hours ago</Badge>
              </div>
              <div className="flex items-center justify-between py-2 border-b">
                <span>Signals Found (24h)</span>
                <Badge variant="secondary">8 new</Badge>
              </div>
              <div className="flex items-center justify-between py-2">
                <span>Failed Sources</span>
                <Badge variant="destructive">1</Badge>
              </div>
            </div>
            <Button variant="outline" className="w-full" disabled={!isConfigured}>
              View Crawl Logs
              <ArrowRight size={16} className="ml-2" />
            </Button>
          </CardContent>
        </Card>

        {/* Data Import */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Files size={20} />
              Data Import
            </CardTitle>
            <CardDescription>
              Import and update directory data from HUD and other sources
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between py-2 border-b">
                <span>HUD PHA Data</span>
                <Badge variant="outline">Last: Jan 2025</Badge>
              </div>
              <div className="flex items-center justify-between py-2">
                <span>NRRS Resources</span>
                <Badge variant="outline">Pending</Badge>
              </div>
            </div>
            <Button variant="outline" className="w-full" disabled={!isConfigured}>
              Run Import
              <ArrowRight size={16} className="ml-2" />
            </Button>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gear size={20} />
              Quick Actions
            </CardTitle>
            <CardDescription>
              Common administrative tasks
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button variant="outline" className="w-full justify-start" disabled={!isConfigured}>
              <Buildings size={18} className="mr-2" />
              Add Organization
            </Button>
            <Button variant="outline" className="w-full justify-start" disabled={!isConfigured}>
              <Files size={18} className="mr-2" />
              Add Program
            </Button>
            <Button variant="outline" className="w-full justify-start" disabled={!isConfigured}>
              <Globe size={18} className="mr-2" />
              Add Source
            </Button>
            <Button variant="outline" className="w-full justify-start" disabled={!isConfigured}>
              <Warning size={18} className="mr-2" />
              Trigger Manual Crawl
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Setup Instructions */}
      <Card className="bg-muted/50">
        <CardHeader>
          <CardTitle>Setup Instructions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-6 text-sm">
            <div>
              <h4 className="font-semibold mb-2">1. Supabase Setup</h4>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                <li>Create a Supabase project</li>
                <li>Run database migrations</li>
                <li>Configure environment variables</li>
                <li>Set up authentication for admin access</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-2">2. Data Import</h4>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                <li>Run PHA import script</li>
                <li>Add initial program data</li>
                <li>Configure web sources</li>
                <li>Deploy crawler worker to Railway</li>
              </ul>
            </div>
          </div>
          <div className="pt-4 border-t">
            <p className="text-xs text-muted-foreground">
              See <code className="bg-background px-1 rounded">/scripts/import-phas.ts</code> for
              the PHA import script. Run with <code className="bg-background px-1 rounded">npx tsx scripts/import-phas.ts</code>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
