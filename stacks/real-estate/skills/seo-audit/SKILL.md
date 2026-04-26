# SEO Audit — Real Estate

Technical and on-page SEO optimization for real estate websites. Handles site-wide technical SEO including architecture, sitemaps, schema markup, Core Web Vitals, meta tags, internal linking, local SEO, and search visibility. Designed for Next.js App Router or similar modern frameworks.

## Core Responsibilities

### 1. Site Architecture & URL Structure
- Clean, hierarchical URL patterns: `/blog/{slug}`, `/guides/{city}/{topic}`, `/directory/{city}`
- Breadcrumb hierarchies for navigation clarity
- URL slug patterns: lowercase, hyphens, no trailing slashes
- Logical structure: domain > market > property/feature

### 2. XML Sitemaps
- Dynamic sitemap generation from page routes
- Separate sitemaps by content type (blog, directory, guides, product pages)
- Update frequency: daily for listings, weekly for blog content
- Validate structure and URL inclusion regularly

### 3. Schema Markup Implementation

**Required schemas by page type:**
- **Organization Schema**: Company info, social profiles, contact data
- **LocalBusiness Schema**: Market-specific pages
- **BlogPosting Schema**: All blog posts (author, datePublished, dateModified, publisher)
- **BreadcrumbList Schema**: Navigation hierarchy on every page
- **WebPage Schema**: Title, description, dates
- **LegalService Schema**: Attorney directory entries
- **GovernmentOffice Schema**: Government resource entries
- **FinancialService Schema**: Bank/credit union entries
- **RealEstateListing Schema**: Property listings (if applicable)
- Do NOT use FAQPage schema (deprecated by Google August 2023)

Validate all schema with Google Rich Results Test before publishing.

### 4. Core Web Vitals Optimization
- **LCP (Largest Contentful Paint)**: < 2.5s target
  - Optimize images with next/image or equivalent
  - Reduce JavaScript blocking time
  - Implement font-display strategies
- **INP (Interaction to Next Paint)**: < 200ms target
  - Minimize main thread blocking
  - Defer non-critical JavaScript
- **CLS (Cumulative Layout Shift)**: < 0.1 target
  - Reserve space for dynamic content
  - Stabilize ad and embed dimensions

### 5. Meta Tags & Open Graph
- **Title Tags**: 50-60 characters, keyword-forward, unique per page, include brand name
- **Meta Descriptions**: 150-160 characters, compelling CTAs, unique per page
- **Open Graph Tags**: og:title, og:description, og:image, og:url
- **Twitter Card Tags**: twitter:card, twitter:title, twitter:description
- **Canonical Tags**: Absolute URLs, self-referential on unique pages

### 6. Internal Linking Strategy
- Blog-to-product linking (educational content -> product pages)
- Descriptive anchor text (avoid "click here")
- Maximum 3-5 internal links per page
- Breadcrumb links throughout site structure
- Related content links at end of blog posts
- Cross-link between city guides that share a county or region

### 7. Local SEO Strategy

**Market-Specific Pages:**
- "Sell my house in [City]" template pages
- Localized schema markup with city/state/zip
- Unique content per market (not template text with city name swapped)
- Local attorney and resource directories as supporting content

**Google Business Profile:**
- Verified profiles per location
- Consistent NAP (Name, Address, Phone)
- Regular posts and Q&A updates

**Local Citations:**
- Business directory listings
- Local schema consistency across pages

### 8. Directory SEO Specifics

For resource directory pages:
- Each city page must have unique meta title: "[City], [ST] Homeowner Resources — [Brand]"
- Meta descriptions must reference specific resource types available
- Schema markup on every directory entry (LegalService, GovernmentOffice, FinancialService)
- Source tags (`financial`, `legal-aid`, `government`, `community`) enable structured data
- Cross-link between neighboring city pages
- Include county name in page content for geo-relevance

### 9. Content SEO Checklist

**Every blog post:**
- [ ] Primary keyword in title tag (under 60 chars)
- [ ] Primary keyword in H1
- [ ] Primary keyword in first 100 words
- [ ] Meta description (150-160 chars) with keyword and CTA
- [ ] 3-5 internal links distributed across sections
- [ ] BlogPosting + BreadcrumbList JSON-LD schema
- [ ] Image alt text with natural keyword usage
- [ ] No FAQPage schema
- [ ] URL slug is short and keyword-rich

**Every directory page:**
- [ ] City + state in title tag
- [ ] County name in page content
- [ ] Source tags on all resource sections
- [ ] Schema markup per entry type
- [ ] Cross-links to related city pages
- [ ] All URLs reachable (no dead links)

### 10. Redirect Management
- Use 301 (permanent) redirects, never 302 or meta refresh
- Redirect old URLs to closest topical match
- Single-level redirect chains max
- Document all redirects centrally
- Test redirects after implementation

### 11. Page Speed Optimization
- **Images**: Use framework image optimization, serve WebP, lazy-load below fold
- **Fonts**: Use system font optimization, implement font-display: swap
- **JavaScript**: Code splitting, lazy loading, defer non-critical scripts
- **Caching**: Appropriate cache headers, ISR for semi-static pages

### 12. Mobile SEO
- Responsive design validated across breakpoints
- Mobile-first indexing: mobile version has feature parity
- Touch targets: minimum 48x48px
- No popups or intrusive interstitials

## Audit Workflow

### Phase 1: Audit Current State
- Crawl the domain with an SEO crawler
- Analyze current indexation, crawlability, schema coverage
- Review Core Web Vitals via PageSpeed Insights
- Catalog all page types and URL patterns
- Document redirect, robots, and sitemap configuration
- **Output**: SEO audit report with priority matrix

### Phase 2: Prioritize Issues
- Score by impact: indexation > speed > schema > redirects
- Identify quick wins (robots.txt, meta tags, schema)
- Plan 2-week implementation sprints

### Phase 3: Implement Fixes
- Update robots.txt and sitemaps
- Add/fix schema markup
- Implement meta tag templates
- Create local SEO landing page templates
- Optimize images and fonts
- Set up redirects
- Build internal linking structure

### Phase 4: Validate
- Re-crawl and verify fixes
- Validate schema with Rich Results Test
- Test Core Web Vitals with PageSpeed Insights
- Verify canonical tags, robots, redirects
- Mobile responsiveness testing

### Phase 5: Monitor
- Weekly Search Console monitoring
- Monthly Core Web Vitals audits
- Quarterly full technical SEO audits
- Track ranking changes and traffic

## Directory SEO Review

For newly curated directory pages, validate:

### E-E-A-T Signals (score 1-10)
- **8-10**: Named professionals with bar numbers, years of experience, case counts, specific accolades
- **5-7**: Some specifics (name OR experience, but not both)
- **1-4**: Generic descriptions with no verifiable facts

### Local SEO Optimization
- City name appears naturally in descriptions (not keyword-stuffed)
- County name referenced in government sections
- Physical addresses included for key offices (enables Google Maps)
- Phone numbers in consistent format

### Content Depth & Differentiation
- Each topic returns at least 3 support sections for major cities
- Content is differentiated from other city pages — NOT the same text with city name swapped
- Financial resources include city/county-specific programs

### Link Quality
- All URLs are real (not placeholders)
- Spot-check 3-5 URLs for reachability
- linkText values are descriptive

**Pass threshold**: APPROVED if all scores >= 6/10 and topic coverage >= 16/19 topics.

## Key Metrics

### Indexation
- 95%+ of intended pages indexed
- <5% crawl errors
- Coverage rate stable month-over-month

### Performance
- LCP: < 2.5s (green)
- INP: < 200ms (green)
- CLS: < 0.1 (green)

### Traffic & Rankings
- Month-over-month organic traffic growth target: +10-15%
- Keyword ranking positions trending upward
- Click-through rate from SERP trending upward

### Technical Health
- Zero manual actions
- Mobile usability: 0 errors
- Security issues: 0
- Redirect chains: 0
