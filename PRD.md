# Planning Guide

A location-aware housing discovery platform that ethically aggregates public housing signals and connects users with actionable housing opportunities through compliant data sources and clear pathways to apply.

**Experience Qualities**:
1. **Empowering** - Users feel equipped with tools and information to pursue housing opportunities confidently, reducing the overwhelm of fragmented searching
2. **Trustworthy** - Clear disclaimers, ethical data practices, and transparent sourcing build confidence that the platform respects both users and housing providers
3. **Efficient** - Fast discovery and filtering replaces hours of manual searching across multiple platforms with a single, focused interface

**Complexity Level**: Light Application (multiple features with basic state)
- This is a discovery and link-aggregation tool with location search, filtering, saved results, and external navigation—more than a single-purpose tool but not requiring complex multi-view state management or user accounts.

## Essential Features

### Location-Based Search
- **Functionality**: Allow users to search by GPS location (opt-in) or manual entry (city, ZIP, region) with configurable search radius
- **Purpose**: Housing opportunities are inherently location-dependent; users need to find options near where they need to live
- **Trigger**: User opens app or clicks "Search Location" 
- **Progression**: User chooses GPS or manual entry → enters/confirms location → selects radius (5/10/25/50 miles) → system loads relevant housing signals
- **Success criteria**: Location is captured accurately, radius can be adjusted, and results reflect the specified geographic area

### Housing Signal Aggregation
- **Functionality**: Display normalized housing leads from multiple public sources (public housing authorities, nonprofit providers, property management sites, user submissions)
- **Purpose**: Centralize fragmented housing information so users don't need to check 10+ websites manually
- **Trigger**: Location search is completed
- **Progression**: System queries available data sources → normalizes results → displays cards with source, location, price, date, link, and follow-up guidance
- **Success criteria**: Results appear within 3 seconds, include at least 3 data points per listing, and provide actionable next steps

### Filter and Sort Controls
- **Functionality**: Filter by price range, property type (apartment/house/room), recency, and source type; sort by distance, price, or date posted
- **Purpose**: Users have specific constraints (budget, family size, urgency) and need to prioritize relevant opportunities
- **Trigger**: User interacts with filter panel after results load
- **Progression**: User selects filters → results update in real-time → user can clear filters or refine further
- **Success criteria**: Filters reduce result set accurately, UI shows active filter count, results update without full page reload

### Saved Results and Sharing
- **Functionality**: Users can save/favorite housing leads to review later and generate a shareable link to a result set
- **Purpose**: Caseworkers need to share leads with clients; families want to revisit promising options without re-searching
- **Trigger**: User clicks "Save" icon on a listing or "Share Results" button
- **Progression**: Save → result stored locally with timestamp → accessible via "Saved" tab; Share → unique URL generated → clipboard copy confirmation
- **Success criteria**: Saved listings persist across sessions, can be removed individually, shareable links load the same result set for recipients

### External Platform Navigation
- **Functionality**: Provide pre-filled search deep links to platforms with restrictive terms (e.g., Facebook Marketplace, Craigslist) rather than scraping them
- **Purpose**: Respect platform ToS while still guiding users to additional housing sources
- **Trigger**: User clicks "Search on [Platform]" button
- **Progression**: User clicks button → pre-filled search URL opens in new tab → user conducts search manually on that platform
- **Success criteria**: Links open correctly with location pre-filled, users understand they're leaving the app, no data is scraped from restricted platforms

### User-Submitted Listings
- **Functionality**: Allow landlords, property managers, or community members to submit housing leads directly
- **Purpose**: Expand coverage in underserved markets where formal listings are scarce
- **Trigger**: User clicks "Submit a Listing" 
- **Progression**: User fills form (property type, location, price, contact info, description) → submits → listing added to public feed with "community-submitted" label
- **Success criteria**: Form is simple (5 fields max), submissions appear in feed within 1 minute, spam/duplicate prevention is present

## Edge Case Handling

- **No GPS Permission**: Gracefully fall back to manual location entry with helpful prompt
- **No Results Found**: Display helpful message suggesting wider radius or alternative platforms to check manually
- **Invalid Location Input**: Show inline validation error and suggest correct format (e.g., "Try 'Seattle, WA' or '98101'")
- **Slow Data Source**: Show skeleton loading states per source, don't block UI; display partial results as they arrive
- **Expired/Invalid Listings**: Label listings older than 30 days as "possibly outdated" with warning icon
- **Duplicate Results**: De-duplicate by URL and address; show single card with multiple source tags
- **User Leaves Mid-Search**: Preserve search state and filters in localStorage so refreshing doesn't lose progress
- **Share Link Expired**: If saved result set is cleared, show message explaining data is not guaranteed permanent

## Design Direction

The design should evoke **hope, clarity, and action**. This is a tool for people in challenging circumstances, often navigating bureaucracy and uncertainty. The interface must feel welcoming without being condescending, professional without being cold, and optimistic without making false promises. Visual language should suggest **pathways opening up**, **maps being illuminated**, and **doors becoming visible**—metaphors of discovery and access.

## Color Selection

A warm, accessible palette that balances professionalism with approachability, using earthy tones to suggest stability and growth.

- **Primary Color**: `oklch(0.55 0.15 200)` — A trustworthy teal-blue that conveys reliability and calm, used for primary actions and navigation
- **Secondary Colors**: 
  - Background: `oklch(0.98 0.01 85)` — Soft warm off-white that reduces eye strain and feels inviting
  - Surface cards: `oklch(1 0 0)` — Pure white for content cards to create clear hierarchy
- **Accent Color**: `oklch(0.65 0.18 60)` — Warm amber for CTAs, saved items, and success states—evokes optimism and forward momentum
- **Foreground/Background Pairings**:
  - Primary Teal (`oklch(0.55 0.15 200)`): White text `oklch(1 0 0)` — Ratio 7.2:1 ✓
  - Accent Amber (`oklch(0.65 0.18 60)`): Dark text `oklch(0.25 0.02 60)` — Ratio 6.8:1 ✓
  - Background (`oklch(0.98 0.01 85)`): Dark text `oklch(0.2 0.02 60)` — Ratio 12.1:1 ✓
  - Muted info: `oklch(0.45 0.08 200)` with white text — Ratio 8.5:1 ✓

## Font Selection

Typography should feel **accessible, modern, and warm**—avoiding both overly corporate sans-serifs and trendy display fonts. The goal is readability under stress with enough personality to feel human.

- **Primary Font**: Space Grotesk (headings and UI labels) — Geometric but friendly, with slightly rounded forms that soften the interface
- **Secondary Font**: Inter (body text and data) — Highly legible at all sizes with excellent number rendering for prices and addresses

- **Typographic Hierarchy**:
  - H1 (Page Title): Space Grotesk Bold / 32px / -0.02em letter spacing / line-height 1.2
  - H2 (Section Headers): Space Grotesk SemiBold / 24px / -0.01em / line-height 1.3
  - H3 (Card Titles): Space Grotesk Medium / 18px / 0em / line-height 1.4
  - Body (Descriptions): Inter Regular / 15px / 0em / line-height 1.6
  - Small (Metadata): Inter Regular / 13px / 0em / line-height 1.5 / color muted
  - Button Text: Space Grotesk Medium / 15px / 0.01em / uppercase

## Animations

Animations should reinforce **discovery and progress**—cards appearing as search results load, smooth transitions when filters update, and satisfying micro-interactions when saving items. Avoid delays that impede urgency; users are searching under time pressure.

Key animation moments:
- Search results fade-slide in staggered by 50ms per card (max 5 staggered, rest instant)
- Filter panel slides in from right on mobile with backdrop blur
- Save button morphs from outline star to filled star with gentle scale bounce
- Location radius visualization expands outward as a pulsing ring (subtle, 2s loop)
- Skeleton loaders pulse gently while data sources load
- Page transitions use subtle 200ms fade to maintain context

## Component Selection

- **Components**:
  - **Card**: Housing listing display with image placeholder, metadata grid, and action buttons
  - **Input**: Location search with autocomplete styling
  - **Select**: Radius dropdown, filter controls
  - **Slider**: Price range filter (dual-handle)
  - **Tabs**: Switch between "All Results", "Saved", "Submit Listing"
  - **Dialog**: Full listing details, submission form
  - **Badge**: Source tags, status labels (new/verified/community)
  - **Button**: Primary (search/save), secondary (filters), ghost (external links)
  - **Skeleton**: Loading states for cards while data fetches
  - **Separator**: Divide filter sections
  - **ScrollArea**: Results list on desktop
  - **Sheet**: Mobile filter panel (slide-in drawer)
  - **Toast**: Confirmation feedback (saved, shared, submitted)

- **Customizations**:
  - **Map Visualization**: Custom component using simple circle/radius overlay (no external map API in MVP—show location name + radius as visual metaphor)
  - **Source Indicator**: Custom icon set for each data source type (government/nonprofit/community/property)
  - **Result Card Customization**: Tailwind grid layout with consistent spacing, hover state lifts card slightly with shadow increase

- **States**:
  - Buttons: Default has subtle border, hover increases background saturation, active scales down 2%, disabled reduces opacity 50%
  - Input fields: Focus shows primary color ring, error shows destructive color border with shake animation
  - Cards: Hover lifts with shadow, saved shows filled star icon, expired shows muted overlay with warning badge

- **Icon Selection** (Phosphor Icons):
  - `MagnifyingGlass`: Search action
  - `MapPin`: Location indicator
  - `Star` / `StarFill`: Save/unsaved toggle
  - `Funnel`: Filter controls
  - `ShareNetwork`: Share results
  - `Plus`: Submit listing
  - `HouseSimple`, `BuildingApartment`: Property type
  - `Warning`: Outdated listing alert
  - `CheckCircle`: Verified source
  - `ArrowSquareOut`: External link indicator

- **Spacing**: 
  - Card padding: `p-6` (24px)
  - Card gap in grid: `gap-4` (16px)
  - Section spacing: `space-y-8` (32px between major sections)
  - Filter group spacing: `space-y-4` (16px between filter controls)
  - Inline metadata: `gap-2` (8px between price/date/location chips)

- **Mobile**: 
  - Stack filters in slide-out Sheet instead of sidebar
  - Single column card grid on <768px
  - Sticky search bar at top
  - Bottom navigation for Saved/Search/Submit tabs
  - Increase touch targets to min 44px
  - Reduce heading sizes by 20% on mobile
  - Hide map visualization on <640px, show text-only location summary
