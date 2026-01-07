import { useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Checkbox } from '@/components/ui/checkbox'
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
  Compass,
  ArrowRight,
  ArrowLeft,
  Phone,
  FileText,
  CheckCircle,
  MapPin,
  House,
  Users,
  ShieldCheck,
  Heart,
  Scales,
  Baby,
  Buildings,
} from '@phosphor-icons/react'
import {
  NEBRASKA_COUNTIES,
  COMMON_DOCUMENTS,
  CONTACT_SCRIPTS,
  DISCLAIMERS,
  PROGRAM_CATEGORY_LABELS,
} from '@/lib/constants'
import type { RiskFactor, IncomeBand, Immediacy, GuidanceOutput, Program } from '@/lib/types'

// Guidance wizard steps
type WizardStep = 'location' | 'situation' | 'household' | 'results'

interface GuidanceState {
  county: string
  city: string
  riskFactors: RiskFactor[]
  immediacy: Immediacy
  householdSize: number
  incomeBand: IncomeBand
}

const RISK_FACTOR_OPTIONS: { value: RiskFactor; label: string; icon: typeof House; description: string }[] = [
  {
    value: 'homeless',
    label: 'Currently Homeless',
    icon: House,
    description: 'Living on the street, in a shelter, or staying temporarily with others',
  },
  {
    value: 'dv',
    label: 'Domestic Violence',
    icon: ShieldCheck,
    description: 'Fleeing or escaping domestic violence or abuse',
  },
  {
    value: 'veteran',
    label: 'Veteran',
    icon: ShieldCheck,
    description: 'Have served in the U.S. military',
  },
  {
    value: 'disability',
    label: 'Disability',
    icon: Heart,
    description: 'Have a physical, mental, or developmental disability',
  },
  {
    value: 'reentry',
    label: 'Justice-Involved',
    icon: Scales,
    description: 'Recently released from incarceration or on probation/parole',
  },
  {
    value: 'youth',
    label: 'Youth (18-24)',
    icon: Baby,
    description: 'Young adult, especially aging out of foster care',
  },
]

const IMMEDIACY_OPTIONS: { value: Immediacy; label: string; description: string }[] = [
  {
    value: 'emergency',
    label: 'Emergency (Tonight)',
    description: 'Need shelter or housing immediately',
  },
  {
    value: 'urgent',
    label: 'Urgent (This Week)',
    description: 'Need to find housing very soon',
  },
  {
    value: 'stable',
    label: 'Planning Ahead',
    description: 'Looking to apply for programs with waitlists',
  },
]

const INCOME_OPTIONS: { value: IncomeBand; label: string; description: string }[] = [
  {
    value: 'extremely_low',
    label: 'Extremely Low Income',
    description: 'Below 30% of Area Median Income',
  },
  {
    value: 'very_low',
    label: 'Very Low Income',
    description: '30-50% of Area Median Income',
  },
  {
    value: 'low',
    label: 'Low Income',
    description: '50-80% of Area Median Income',
  },
  {
    value: 'moderate',
    label: 'Moderate Income',
    description: 'Above 80% of Area Median Income',
  },
]

// Generate recommendations based on input
function generateGuidance(state: GuidanceState): GuidanceOutput {
  const recommendations: Program[] = []
  const documents: string[] = [...COMMON_DOCUMENTS.identity, ...COMMON_DOCUMENTS.income]
  const steps: GuidanceOutput['nextSteps'] = []
  const scripts: GuidanceOutput['contactScripts'] = []

  // Emergency/homeless path
  if (state.immediacy === 'emergency' || state.riskFactors.includes('homeless')) {
    steps.push({
      id: '1',
      title: 'Call 211 for Immediate Assistance',
      description: 'Nebraska 211 can connect you with emergency shelters and services in your area.',
      actionType: 'call',
      contactInfo: { phone: '211' },
      priority: 1,
    })
    scripts.push({
      context: 'Emergency shelter inquiry',
      script: CONTACT_SCRIPTS.shelter_emergency,
    })
  }

  // DV path
  if (state.riskFactors.includes('dv')) {
    steps.push({
      id: '2',
      title: 'Contact Domestic Violence Hotline',
      description: 'The National DV Hotline can provide safety planning and local shelter referrals.',
      actionType: 'call',
      contactInfo: { phone: '1-800-799-7233' },
      priority: 1,
    })
    documents.push(...COMMON_DOCUMENTS.special.dv)
  }

  // Veteran path
  if (state.riskFactors.includes('veteran')) {
    steps.push({
      id: '3',
      title: 'Contact VA Homeless Veterans Program',
      description: 'The VA has specific programs for veteran housing assistance.',
      actionType: 'call',
      contactInfo: { phone: '1-877-424-3838' },
      priority: 2,
    })
    documents.push(...COMMON_DOCUMENTS.special.veteran)
  }

  // Disability path
  if (state.riskFactors.includes('disability')) {
    documents.push(...COMMON_DOCUMENTS.special.disability)
  }

  // Reentry path
  if (state.riskFactors.includes('reentry')) {
    documents.push(...COMMON_DOCUMENTS.special.reentry)
  }

  // Standard housing steps
  steps.push({
    id: '4',
    title: 'Contact Your Local PHA',
    description: `Apply for public housing and Section 8 vouchers at your local Public Housing Authority in ${state.county} County.`,
    actionType: 'call',
    priority: 3,
  })

  steps.push({
    id: '5',
    title: 'Gather Required Documents',
    description: 'Collect all necessary documents before visiting housing offices.',
    actionType: 'document',
    priority: 4,
  })

  scripts.push({
    context: 'PHA initial inquiry',
    script: CONTACT_SCRIPTS.pha_initial,
  })

  // Sort steps by priority
  steps.sort((a, b) => a.priority - b.priority)

  // Remove duplicate documents
  const uniqueDocs = [...new Set(documents)]

  return {
    rankedPrograms: recommendations,
    documentChecklist: uniqueDocs,
    nextSteps: steps,
    contactScripts: scripts,
    disclaimers: [DISCLAIMERS.general, DISCLAIMERS.eligibility],
  }
}

export default function Guidance() {
  const [searchParams] = useSearchParams()
  const initialNeed = searchParams.get('need') as RiskFactor | null

  const [step, setStep] = useState<WizardStep>('location')
  const [state, setState] = useState<GuidanceState>({
    county: '',
    city: '',
    riskFactors: initialNeed ? [initialNeed] : [],
    immediacy: 'stable',
    householdSize: 1,
    incomeBand: 'low',
  })
  const [results, setResults] = useState<GuidanceOutput | null>(null)

  const handleNext = () => {
    switch (step) {
      case 'location':
        setStep('situation')
        break
      case 'situation':
        setStep('household')
        break
      case 'household':
        const guidance = generateGuidance(state)
        setResults(guidance)
        setStep('results')
        break
    }
  }

  const handleBack = () => {
    switch (step) {
      case 'situation':
        setStep('location')
        break
      case 'household':
        setStep('situation')
        break
      case 'results':
        setStep('household')
        break
    }
  }

  const handleRiskFactorToggle = (factor: RiskFactor) => {
    setState((prev) => ({
      ...prev,
      riskFactors: prev.riskFactors.includes(factor)
        ? prev.riskFactors.filter((f) => f !== factor)
        : [...prev.riskFactors, factor],
    }))
  }

  const canProceed = () => {
    switch (step) {
      case 'location':
        return state.county !== ''
      case 'situation':
        return true
      case 'household':
        return state.householdSize > 0 && state.incomeBand !== ''
      default:
        return false
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight flex items-center justify-center gap-3">
          <Compass size={32} weight="duotone" className="text-primary" />
          Housing Guidance
        </h1>
        <p className="text-muted-foreground mt-2">
          Answer a few questions to get personalized recommendations for housing programs
          and next steps.
        </p>
      </div>

      {/* Progress Indicator */}
      {step !== 'results' && (
        <div className="flex items-center justify-center gap-2">
          {['location', 'situation', 'household'].map((s, i) => (
            <div
              key={s}
              className={`w-3 h-3 rounded-full ${
                step === s
                  ? 'bg-primary'
                  : ['location', 'situation', 'household'].indexOf(step) > i
                    ? 'bg-primary/50'
                    : 'bg-muted'
              }`}
            />
          ))}
        </div>
      )}

      {/* Step Content */}
      <Card>
        <CardContent className="pt-6">
          {/* Location Step */}
          {step === 'location' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold mb-2">Where are you located?</h2>
                <p className="text-sm text-muted-foreground">
                  We'll find resources available in your area.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <Label>County *</Label>
                  <Select value={state.county} onValueChange={(v) => setState((s) => ({ ...s, county: v }))}>
                    <SelectTrigger className="mt-2">
                      <SelectValue placeholder="Select your county" />
                    </SelectTrigger>
                    <SelectContent>
                      {NEBRASKA_COUNTIES.map((county) => (
                        <SelectItem key={county} value={county}>
                          {county} County
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>City (optional)</Label>
                  <Select value={state.city} onValueChange={(v) => setState((s) => ({ ...s, city: v }))}>
                    <SelectTrigger className="mt-2">
                      <SelectValue placeholder="Select city if known" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Not sure / Other</SelectItem>
                      <SelectItem value="Omaha">Omaha</SelectItem>
                      <SelectItem value="Lincoln">Lincoln</SelectItem>
                      <SelectItem value="Bellevue">Bellevue</SelectItem>
                      <SelectItem value="Grand Island">Grand Island</SelectItem>
                      <SelectItem value="Kearney">Kearney</SelectItem>
                      <SelectItem value="Fremont">Fremont</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          {/* Situation Step */}
          {step === 'situation' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold mb-2">Tell us about your situation</h2>
                <p className="text-sm text-muted-foreground">
                  Select all that apply. This helps us find the right programs for you.
                </p>
              </div>

              <div>
                <Label className="mb-3 block">How urgent is your housing need?</Label>
                <RadioGroup
                  value={state.immediacy}
                  onValueChange={(v) => setState((s) => ({ ...s, immediacy: v as Immediacy }))}
                  className="space-y-2"
                >
                  {IMMEDIACY_OPTIONS.map((option) => (
                    <div key={option.value} className="flex items-start space-x-3 p-3 rounded-lg border hover:bg-muted/50">
                      <RadioGroupItem value={option.value} id={option.value} className="mt-1" />
                      <div>
                        <Label htmlFor={option.value} className="font-medium cursor-pointer">
                          {option.label}
                        </Label>
                        <p className="text-sm text-muted-foreground">{option.description}</p>
                      </div>
                    </div>
                  ))}
                </RadioGroup>
              </div>

              <div>
                <Label className="mb-3 block">Do any of these apply to you? (Select all that apply)</Label>
                <div className="grid sm:grid-cols-2 gap-2">
                  {RISK_FACTOR_OPTIONS.map((option) => (
                    <div
                      key={option.value}
                      className={`flex items-start space-x-3 p-3 rounded-lg border cursor-pointer hover:bg-muted/50 ${
                        state.riskFactors.includes(option.value) ? 'bg-primary/5 border-primary' : ''
                      }`}
                      onClick={() => handleRiskFactorToggle(option.value)}
                    >
                      <Checkbox
                        checked={state.riskFactors.includes(option.value)}
                        onCheckedChange={() => handleRiskFactorToggle(option.value)}
                        className="mt-1"
                      />
                      <div>
                        <Label className="font-medium cursor-pointer">{option.label}</Label>
                        <p className="text-xs text-muted-foreground">{option.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Household Step */}
          {step === 'household' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold mb-2">Household Information</h2>
                <p className="text-sm text-muted-foreground">
                  This helps determine which programs you may qualify for.
                </p>
              </div>

              <div>
                <Label>Household Size</Label>
                <Select
                  value={state.householdSize.toString()}
                  onValueChange={(v) => setState((s) => ({ ...s, householdSize: parseInt(v) }))}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                      <SelectItem key={n} value={n.toString()}>
                        {n} {n === 1 ? 'person' : 'people'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="mb-3 block">Approximate Income Level</Label>
                <RadioGroup
                  value={state.incomeBand}
                  onValueChange={(v) => setState((s) => ({ ...s, incomeBand: v as IncomeBand }))}
                  className="space-y-2"
                >
                  {INCOME_OPTIONS.map((option) => (
                    <div key={option.value} className="flex items-start space-x-3 p-3 rounded-lg border hover:bg-muted/50">
                      <RadioGroupItem value={option.value} id={`income-${option.value}`} className="mt-1" />
                      <div>
                        <Label htmlFor={`income-${option.value}`} className="font-medium cursor-pointer">
                          {option.label}
                        </Label>
                        <p className="text-sm text-muted-foreground">{option.description}</p>
                      </div>
                    </div>
                  ))}
                </RadioGroup>
                <p className="text-xs text-muted-foreground mt-2">
                  Not sure? Select "Low Income" - most affordable housing programs serve this category.
                </p>
              </div>
            </div>
          )}

          {/* Results Step */}
          {step === 'results' && results && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold mb-2 flex items-center gap-2">
                  <CheckCircle size={24} className="text-green-600" />
                  Your Personalized Guidance
                </h2>
                <p className="text-sm text-muted-foreground">
                  Based on your situation in {state.county} County, here are your recommended next steps.
                </p>
              </div>

              {/* Next Steps */}
              <div>
                <h3 className="font-semibold mb-3">Recommended Next Steps</h3>
                <div className="space-y-3">
                  {results.nextSteps.map((step, i) => (
                    <Card key={step.id}>
                      <CardContent className="py-4">
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center flex-shrink-0 font-semibold">
                            {i + 1}
                          </div>
                          <div className="flex-1">
                            <h4 className="font-medium">{step.title}</h4>
                            <p className="text-sm text-muted-foreground mt-1">{step.description}</p>
                            {step.contactInfo?.phone && (
                              <a
                                href={`tel:${step.contactInfo.phone.replace(/\D/g, '')}`}
                                className="inline-flex items-center gap-1 text-primary hover:underline mt-2"
                              >
                                <Phone size={16} />
                                {step.contactInfo.phone}
                              </a>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Document Checklist */}
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="documents">
                  <AccordionTrigger>
                    <span className="flex items-center gap-2">
                      <FileText size={20} />
                      Document Checklist ({results.documentChecklist.length} items)
                    </span>
                  </AccordionTrigger>
                  <AccordionContent>
                    <ul className="space-y-2">
                      {results.documentChecklist.map((doc, i) => (
                        <li key={i} className="flex items-center gap-2 text-sm">
                          <Checkbox id={`doc-${i}`} />
                          <label htmlFor={`doc-${i}`} className="cursor-pointer">
                            {doc}
                          </label>
                        </li>
                      ))}
                    </ul>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="scripts">
                  <AccordionTrigger>
                    <span className="flex items-center gap-2">
                      <Phone size={20} />
                      What to Say When You Call
                    </span>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-4">
                      {results.contactScripts.map((script, i) => (
                        <div key={i}>
                          <h4 className="font-medium text-sm mb-2">{script.context}</h4>
                          <pre className="text-sm bg-muted p-3 rounded-lg whitespace-pre-wrap">
                            {script.script}
                          </pre>
                        </div>
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>

              {/* Disclaimers */}
              <div className="text-xs text-muted-foreground space-y-1 border-t pt-4">
                {results.disclaimers.map((d, i) => (
                  <p key={i}>{d}</p>
                ))}
              </div>

              {/* Links */}
              <div className="flex flex-wrap gap-3">
                <Link to="/pha">
                  <Button variant="outline">
                    <Buildings size={18} className="mr-2" />
                    Find Your PHA
                  </Button>
                </Link>
                <Link to="/resources">
                  <Button variant="outline">
                    <MagnifyingGlass size={18} className="mr-2" />
                    Search All Resources
                  </Button>
                </Link>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          {step !== 'results' && (
            <div className="flex justify-between pt-6 mt-6 border-t">
              <Button variant="ghost" onClick={handleBack} disabled={step === 'location'}>
                <ArrowLeft size={18} className="mr-2" />
                Back
              </Button>
              <Button onClick={handleNext} disabled={!canProceed()}>
                {step === 'household' ? 'Get Recommendations' : 'Continue'}
                <ArrowRight size={18} className="ml-2" />
              </Button>
            </div>
          )}

          {step === 'results' && (
            <div className="pt-6 mt-6 border-t">
              <Button variant="outline" onClick={() => setStep('location')}>
                <ArrowLeft size={18} className="mr-2" />
                Start Over
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
