# SEO Audit

Domain knowledge for the SEO review step: auditing content for meta tags, keywords, internal links, schema markup, and search visibility.

## Before Starting

1. Read `.robin/skills/seo-audit/learnings.md` for past mistakes
2. Identify the content type being audited (blog post, landing page, directory page)
3. Know the target keyword and search intent
4. Check if the project has an SEO configuration or reference file

## Core Methodology

### SEO Audit Workflow

#### 1. On-Page SEO Check

**Title tag:**
- Present and unique
- Under 60 characters
- Primary keyword included
- Compelling (would you click it in search results?)

**Meta description:**
- Present and unique
- 150-160 characters
- Includes primary keyword
- Has a call to action or value proposition

**Heading hierarchy:**
- One H1 per page, includes primary keyword
- H2s for major sections, H3s for subsections
- No skipped heading levels (H1 -> H3 without H2)
- Secondary keywords in H2s/H3s where natural

**Keyword usage:**
- Primary keyword in first 100 words
- Natural usage throughout (not stuffed)
- Variations and related terms used
- If it sounds forced when read aloud, it's keyword-stuffed

**URL slug:**
- Short, keyword-rich
- Lowercase, hyphens between words
- No unnecessary words (the, and, of)

#### 2. Content Signals

**E-E-A-T assessment** (Experience, Expertise, Authoritativeness, Trust):

Score 1-10:
- **8-10:** Named experts with credentials, years of experience, case counts, specific accolades
- **5-7:** Some specifics (name OR experience, but not both)
- **1-4:** Generic descriptions with no verifiable facts

**Content depth:**
- Topic thoroughly covered (a searcher wouldn't need to go elsewhere)
- Questions the reader would naturally have are addressed
- Data and examples support claims
- Differentiated from what competitors rank for

#### 3. Internal Linking

- 3-5 internal links per page, distributed across sections
- Descriptive anchor text (not "click here" or "learn more")
- Links to relevant product pages, related content, and pillar pages
- No more than one link per paragraph
- No orphan pages (every page should have at least one inbound internal link)

#### 4. Schema Markup

Check for appropriate schema based on page type:
- **Blog posts:** BlogPosting JSON-LD (author, date, publisher)
- **Directory pages:** LocalBusiness, LegalService, or GovernmentOffice
- **Landing pages:** Organization, WebPage
- **Product pages:** SoftwareApplication, Product

Validate with Google Rich Results Test criteria:
- Required fields present
- Dates in ISO 8601 format
- URLs are absolute, not relative

#### 5. Technical SEO

- **HTTPS:** All URLs use HTTPS
- **Canonical tag:** Present and self-referential (or correctly pointing to canonical)
- **Mobile-friendly:** Content renders properly on mobile viewport
- **Page speed signals:** No massive images, no render-blocking scripts
- **Structured data errors:** No warnings in schema markup

#### 6. Local SEO (for location-specific content)

- City/region name appears naturally in content
- Physical addresses included for local entities
- Phone numbers in consistent format
- County/state referenced in government sections
- Schema markup includes geographic information

## Quality Checklist

- [ ] Title tag: present, unique, under 60 chars, includes keyword
- [ ] Meta description: present, 150-160 chars, includes keyword and CTA
- [ ] H1: one per page, includes primary keyword
- [ ] Primary keyword in first 100 words
- [ ] 3-5 internal links distributed across sections
- [ ] Schema markup appropriate for page type
- [ ] All URLs use HTTPS
- [ ] E-E-A-T score >= 6/10
- [ ] Content differentiated from competitors

## Common Mistakes to Avoid

1. **Keyword stuffing.** If the primary keyword appears in every paragraph, it reads like a robot wrote it. Use it naturally 3-5 times in a 2,000-word article, plus variations.
2. **Missing meta descriptions.** Every page needs one. Without it, Google generates a snippet that may not reflect your content well.
3. **Internal link clustering.** All 5 internal links in the introduction is not "distributed." Spread them across the full article.
4. **Including deprecated schema.** Google deprecated FAQ rich results in August 2023. Don't add FAQPage schema unless you have a specific reason.
5. **Ignoring E-E-A-T signals.** Generic content without author credentials, specific data, or verifiable expertise will lose to content that has them.

## Output Format

```markdown
## SEO Review: [Page Title]

### Verdict: APPROVED / NEEDS_IMPROVEMENT

### On-Page SEO
- Title tag: {PASS/FAIL} — {details}
- Meta description: {PASS/FAIL} — {details}
- H1: {PASS/FAIL} — {details}
- Keyword usage: {PASS/FAIL} — {details}

### E-E-A-T Score: {X}/10
- {observations}

### Content Depth: {X}/10
- {observations}

### Internal Linking: {PASS/FAIL}
- {count} links found, {distribution notes}

### Schema Markup: {PASS/FAIL}
- {type found, validation status}

### Local SEO: {PASS/FAIL} (if applicable)
- {observations}

### Recommendations
1. {specific, actionable recommendation}
```
