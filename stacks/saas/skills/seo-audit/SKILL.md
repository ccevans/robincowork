# SEO Audit — SaaS

Technical and on-page SEO for SaaS product websites. Covers product pages, documentation SEO, comparison pages, blog content, and developer-focused search optimization.

## SaaS-Specific SEO Priorities

### 1. Product Page SEO
- Target "[category] software" and "[category] tool" keywords
- Include pricing schema markup (Offer schema)
- SoftwareApplication schema on product/feature pages
- AggregateRating schema if you have reviews
- Feature pages should target "[feature] for [use case]" long-tail

### 2. Comparison Page SEO
- Target "[your product] vs [competitor]" and "[competitor] alternative" keywords
- Fair, detailed comparisons rank better than biased ones (Google E-E-A-T)
- Include pricing, feature-by-feature breakdowns, and use case recommendations
- Update quarterly (stale comparison pages lose rankings fast)

### 3. Documentation SEO
- Docs should be indexable (not behind auth walls)
- Use descriptive H1s that match search intent ("How to [verb] [noun]" patterns)
- Include breadcrumbs for navigation and crawlability
- Code examples improve dwell time and reduce bounce rate
- Target "how to [action] in [your product]" and "[your product] [feature] setup"

### 4. Blog Content SEO
- Target informational queries that your buyers search before they know they need a tool
- Hub-and-spoke model: pillar pages for categories, cluster posts for specifics
- Include comparison keywords naturally within educational content
- Internal link from every blog post to at least one product page

### 5. Landing Page SEO
- One keyword focus per landing page
- Match search intent exactly (informational vs. transactional)
- Above-the-fold content must include the primary keyword and value prop
- Page speed is critical — landing pages must score 90+ on PageSpeed Insights

## Technical SEO Checklist

### Site Architecture
- [ ] Clean URL structure: `/product/{feature}`, `/blog/{slug}`, `/docs/{section}/{page}`
- [ ] Breadcrumb navigation on all pages
- [ ] XML sitemap with all indexable pages
- [ ] robots.txt blocks admin, staging, and API endpoints

### Schema Markup
- [ ] Organization schema on homepage
- [ ] SoftwareApplication schema on product pages
- [ ] Article/BlogPosting schema on blog posts
- [ ] BreadcrumbList schema on all pages
- [ ] Offer schema on pricing page
- [ ] AggregateRating schema if reviews available

### Core Web Vitals
- [ ] LCP < 2.5s on all page types
- [ ] INP < 200ms
- [ ] CLS < 0.1
- [ ] Lighthouse score 90+ on key pages

### Meta Tags
- [ ] Unique title tags on every page (50-60 chars)
- [ ] Unique meta descriptions on every page (150-160 chars)
- [ ] Open Graph tags for social sharing
- [ ] Canonical tags on all pages

### Internal Linking
- [ ] Every blog post links to 1+ product page
- [ ] Product pages link to relevant blog content
- [ ] Docs link to related feature pages
- [ ] Comparison pages link to free trial/demo

## Audit Workflow

### Phase 1: Crawl & Catalog
- Crawl all indexable pages
- Catalog page types, URL patterns, and content depth
- Check indexation status in Search Console
- Identify orphaned pages (no internal links pointing to them)

### Phase 2: Keyword Gap Analysis
- Map existing pages to target keywords
- Identify missing content for high-value keywords
- Check if competitor pages rank for your brand keywords
- Prioritize: product keywords > comparison keywords > informational keywords

### Phase 3: Technical Fixes
- Fix schema errors (validate with Rich Results Test)
- Add missing meta tags
- Fix broken internal links
- Resolve redirect chains
- Optimize page speed

### Phase 4: Content Optimization
- Update stale comparison pages with current pricing/features
- Add schema markup to pages missing it
- Improve thin content pages (< 500 words with no unique value)
- Cross-link related content

### Phase 5: Monitor
- Weekly Search Console check (coverage, performance)
- Monthly keyword ranking tracking
- Quarterly full technical audit
- Track organic trial signups and demo requests by landing page

## SaaS SEO Metrics

### Organic Pipeline
- Organic visits to product pages (week over week)
- Organic trial signups (attributed to landing page)
- Organic demo requests
- Blog -> product page click-through rate

### Technical Health
- Indexed pages / total indexable pages (target: 95%+)
- Core Web Vitals pass rate
- Crawl errors (target: <5%)
- Average page load time

### Content Performance
- Organic traffic by content type (blog, docs, product, comparison)
- Keyword ranking distribution (top 3, top 10, top 20)
- Click-through rate from SERP
- Bounce rate by page type
