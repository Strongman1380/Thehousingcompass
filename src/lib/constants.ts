// Nebraska Housing Navigation Platform Constants

// All 93 Nebraska Counties
export const NEBRASKA_COUNTIES = [
  'Adams',
  'Antelope',
  'Arthur',
  'Banner',
  'Blaine',
  'Boone',
  'Box Butte',
  'Boyd',
  'Brown',
  'Buffalo',
  'Burt',
  'Butler',
  'Cass',
  'Cedar',
  'Chase',
  'Cherry',
  'Cheyenne',
  'Clay',
  'Colfax',
  'Cuming',
  'Custer',
  'Dakota',
  'Dawes',
  'Dawson',
  'Deuel',
  'Dixon',
  'Dodge',
  'Douglas',
  'Dundy',
  'Fillmore',
  'Franklin',
  'Frontier',
  'Furnas',
  'Gage',
  'Garden',
  'Garfield',
  'Gosper',
  'Grant',
  'Greeley',
  'Hall',
  'Hamilton',
  'Harlan',
  'Hayes',
  'Hitchcock',
  'Holt',
  'Hooker',
  'Howard',
  'Jefferson',
  'Johnson',
  'Kearney',
  'Keith',
  'Keya Paha',
  'Kimball',
  'Knox',
  'Lancaster',
  'Lincoln',
  'Logan',
  'Loup',
  'Madison',
  'McPherson',
  'Merrick',
  'Morrill',
  'Nance',
  'Nemaha',
  'Nuckolls',
  'Otoe',
  'Pawnee',
  'Perkins',
  'Phelps',
  'Pierce',
  'Platte',
  'Polk',
  'Red Willow',
  'Richardson',
  'Rock',
  'Saline',
  'Sarpy',
  'Saunders',
  'Scotts Bluff',
  'Seward',
  'Sheridan',
  'Sherman',
  'Sioux',
  'Stanton',
  'Thayer',
  'Thomas',
  'Thurston',
  'Valley',
  'Washington',
  'Wayne',
  'Webster',
  'Wheeler',
  'York',
] as const

export type NebraskaCountyName = typeof NEBRASKA_COUNTIES[number]

// Major Nebraska Cities
export const NEBRASKA_CITIES = [
  'Omaha',
  'Lincoln',
  'Bellevue',
  'Grand Island',
  'Kearney',
  'Fremont',
  'Hastings',
  'Norfolk',
  'North Platte',
  'Columbus',
  'Papillion',
  'La Vista',
  'Scottsbluff',
  'South Sioux City',
  'Beatrice',
  'Lexington',
  'Alliance',
  'Blair',
  'York',
  'McCook',
  'Nebraska City',
  'Seward',
  'Crete',
  'Sidney',
  'Plattsmouth',
  'Gering',
  'Wayne',
  'Holdrege',
  'Chadron',
  'Schuyler',
] as const

// Program category labels for display
export const PROGRAM_CATEGORY_LABELS: Record<string, string> = {
  shelter: 'Emergency Shelter',
  transitional: 'Transitional Housing',
  supportive: 'Permanent Supportive Housing',
  rental_assistance: 'Rental Assistance',
  deposit_help: 'Security Deposit Assistance',
  public_housing: 'Public Housing',
  voucher: 'Housing Choice Vouchers',
  homeownership: 'Homeownership Programs',
  utility_assistance: 'Utility Assistance',
  case_management: 'Housing Case Management',
  legal_services: 'Housing Legal Services',
  other: 'Other Housing Services',
}

// Eligibility tag labels for display
export const ELIGIBILITY_TAG_LABELS: Record<string, string> = {
  homeless: 'Currently Homeless',
  at_risk_homeless: 'At Risk of Homelessness',
  domestic_violence: 'Domestic Violence Survivors',
  reentry: 'Justice-Involved',
  disability: 'Persons with Disabilities',
  veteran: 'Veterans',
  youth: 'Youth (Aging Out of Foster Care)',
  elderly: 'Seniors (62+)',
  families: 'Families with Children',
  single_adults: 'Single Adults',
  mental_health: 'Mental Health Conditions',
  substance_use: 'Substance Use Recovery',
  hiv_aids: 'Persons Living with HIV/AIDS',
  low_income: 'Low Income (≤80% AMI)',
  very_low_income: 'Very Low Income (≤50% AMI)',
  extremely_low_income: 'Extremely Low Income (≤30% AMI)',
}

// Risk factor mapping for guidance engine
export const RISK_FACTOR_TO_ELIGIBILITY: Record<string, string[]> = {
  homeless: ['homeless', 'at_risk_homeless'],
  dv: ['domestic_violence'],
  reentry: ['reentry'],
  disability: ['disability', 'mental_health'],
  veteran: ['veteran'],
  youth: ['youth'],
}

// Signal type labels
export const SIGNAL_TYPE_LABELS: Record<string, string> = {
  vacancy: 'Available Unit',
  waitlist_open: 'Waitlist Open',
  waitlist_closed: 'Waitlist Closed',
  application_window: 'Application Window',
  call_for_availability: 'Call for Availability',
}

// Organization type labels
export const ORGANIZATION_TYPE_LABELS: Record<string, string> = {
  PHA: 'Public Housing Authority',
  Nonprofit: 'Nonprofit Organization',
  Developer: 'Housing Developer',
  PropertyManager: 'Property Management',
  Landlord: 'Private Landlord',
  Government: 'Government Agency',
}

// Common document requirements
export const COMMON_DOCUMENTS = {
  identity: [
    'Government-issued photo ID (driver\'s license, state ID, passport)',
    'Social Security cards for all household members',
    'Birth certificates for all household members',
  ],
  income: [
    'Pay stubs from the last 30-60 days',
    'Tax returns from the last 2 years',
    'Social Security or disability award letters',
    'Child support documentation',
    'Bank statements from the last 3 months',
  ],
  housing: [
    'Current lease agreement (if applicable)',
    'Landlord contact information',
    'Rental history for the past 3-5 years',
    'Eviction records (if any)',
  ],
  special: {
    veteran: ['DD-214 or other proof of military service', 'VA benefits documentation'],
    disability: ['Proof of disability status', 'SSI/SSDI award letter'],
    dv: ['Documentation from shelter or advocacy agency (if available)'],
    reentry: ['Release documentation', 'Parole/probation officer contact'],
  },
}

// Contact script templates
export const CONTACT_SCRIPTS = {
  pha_initial: `Hello, I'm calling to inquire about housing assistance. I'm looking for information about:
- Whether your waitlist is currently open
- What programs you offer
- What documents I need to apply
- The estimated wait time

Could you please help me with this information?`,

  shelter_emergency: `Hello, I'm in need of emergency shelter. Can you tell me:
- Do you have any available beds tonight?
- What is the intake process?
- What should I bring with me?
- What time should I arrive?`,

  rental_assistance: `Hello, I'm calling about rental assistance programs. I'd like to know:
- What programs are currently available?
- What are the eligibility requirements?
- How do I apply?
- Is there a waitlist?`,
}

// Area Median Income (AMI) limits for Nebraska (approximate 2024 values)
// These should be updated annually
export const AMI_LIMITS = {
  // For a household of 4 in Nebraska (statewide average)
  ami_100: 85000,
  ami_80: 68000, // Low income
  ami_50: 42500, // Very low income
  ami_30: 25500, // Extremely low income
}

// Default search radius options (in miles)
export const SEARCH_RADIUS_OPTIONS = [5, 10, 25, 50, 100]

// Disclaimer text
export const DISCLAIMERS = {
  availability: 'Housing availability changes frequently. Please contact the provider directly to verify current availability.',
  eligibility: 'Eligibility requirements vary by program. This information is for guidance only - providers make all final eligibility determinations.',
  waitlist: 'Waitlist status and wait times are estimates based on available information. Actual wait times may vary significantly.',
  general: 'This platform provides navigation assistance only. We do not guarantee housing placement or program acceptance.',
}
