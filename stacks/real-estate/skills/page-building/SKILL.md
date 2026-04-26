# Page Building — Real Estate Directory

Build structured resource pages for local directories — attorney directories, government resource pages, community service directories, and city-specific resource hubs. Pages are data-driven JavaScript modules that export structured resource data for rendering.

## When to Use
- Building local resource/directory pages for cities
- Creating attorney and professional service directory entries
- Assembling government office and community organization data
- Expanding directory coverage to new cities or counties

## Seven-Phase Workflow

### Phase 1: Read Tracker & Identify Target
1. Read the progress tracker to identify the city to curate
2. Determine the state (affects which resources, legal facts, and area codes apply)
3. Check population tier to determine curation depth

### Phase 2: Research Resources
For the target city, web search and verify:

**Government offices:**
- County clerk of court / probate court (address, phone, hours, officeholder)
- County tax collector (address, phone, online payment URL, due dates)
- County code enforcement (address, phone, website)
- Federal bankruptcy court district

**Legal professionals (3-5 per category):**
- Foreclosure defense attorneys
- Bankruptcy attorneys
- Probate/estate attorneys
- Family law/divorce attorneys
- HOA attorneys (2-3)

**Community resources:**
- Legal Aid office in county (address, phone, URL)
- HUD-approved housing counselors (search hud.gov)
- State/county financial assistance programs
- Domestic violence shelter + 24hr crisis hotline
- Veterans services office
- Senior services / Area Agency on Aging
- Major bank branch counts in metro area

**If a city has insufficient resources** (< 3 total attorneys across all categories): Skip the city. Report and move on.

### Phase 3: Create Resource File
Create a JavaScript module exporting structured resource data.

Required exports:
- `{CITY}_BANKS` — array of bank/credit union data
- `{CITY}_FINANCIAL_RESOURCES` — array of financial resource sections
- `{CITY}_ATTORNEYS` — object keyed by topic (foreclosure, bankruptcy, probate, divorce, hoa, etc.)
- `{CITY}_LEGAL_AID` — array of legal aid organizations
- `{CITY}_GOVERNMENT` — object with source tags for schema markup
- `{CITY}_COMMUNITY` — object of community resources
- `get{City}TopicResources(topicSlug)` — function covering all topic slugs

### Phase 4: Register in Index
Add an entry to the resource loader map so the page is discoverable:
- Insert in alphabetical order within the state section
- Slug format: `{city-name}-{state}` (lowercase, hyphens for spaces)
- Slug must match the camelCase filename

### Phase 5: Test
Run the curated-cities test suite. Fix any failures before proceeding. Tests validate:
1. **Loader registration** — every resource file has a matching loader entry
2. **Topic slug coverage** — every canonical topic returns curated content
3. **URL format enforcement** — all resource URLs use HTTPS
4. **Source tags and validation** — required source tags present

### Phase 6: Self-Validation (before commit)
Validate your own work:

1. **Area code check**: Every phone area code matches the city's state and region
2. **Uniqueness check**: Read 2-3 other city resource files. Confirm no more than 1 shared firm.
3. **Description quality check**: Every attorney description includes at least one specific detail (named attorney, years of experience, case count, accolade)
4. **Government address check**: County name in entries matches the actual county
5. **No fabricated entities**: Every entry with a city name in the title has a verifiable URL
6. **Link reachability**: Test all URLs with `curl -sI --max-time 5`. Dead links must be removed.

### Phase 7: Commit
1. Git add the new resource file + modified index
2. Git commit with a descriptive message
3. Commit to the feature branch, not main

## Anti-Template Rules

**Every resource entry MUST be individually researched for the specific city, county, and state.**

1. **NEVER reuse data from other city files.** Each city must have uniquely researched resources.
2. **NEVER mix state data.** Each state has its own bar association, legal aid, housing finance agency, bankruptcy court, and emergency services.
3. **Phone area codes MUST match the city's state and region.** A wrong-state area code is always wrong.
4. **Descriptions must be firm-specific.** Include named professionals, years of experience, specific accolades, or practice focus.
5. **Do NOT fabricate entities.** Only list offices you can verify with a URL.
6. **Government addresses must be for the correct county AND state.**
7. **Prefer HTTPS for all URLs.** Only use HTTP if HTTPS genuinely fails.

## Quality Tiers

### Tier 1 (population > 50,000) — Full Curation
- Every phone number verified from org's own website
- Every URL returns 200
- Minimum 3 attorneys per topic
- Government offices include address + hours + officeholder name
- 3+ HUD-approved housing counselors
- Domestic violence shelter with 24hr crisis hotline
- Veterans and senior services offices

### Tier 2 (population 10,000-50,000) — Reduced Curation
- County-level government offices required
- Minimum 1-2 attorneys per topic (county-level firms acceptable)
- Legal Aid office required (may be county or regional)
- At least 1 HUD-approved housing counselor
- Community resources: best-effort (may reference county-level resources)
- If fewer than 3 total attorneys found: SKIP the city

## JavaScript Naming Rules
- All variable names, function names, and unquoted object keys MUST be valid JS identifiers
- Hyphens are NOT allowed in identifiers (treated as minus operators)
- Multi-word city names use camelCase: `rockHillLocations`, `mountPleasantLocations`
- Function names use camelCase: `getRockHillTopicResources`
- Export constants use UPPER_SNAKE_CASE: `ROCK_HILL_BANKS`, `MOUNT_PLEASANT_BANKS`
- File names use camelCase: `rockHillResources.js`

## Error Recovery
- If tests fail after 3 fix attempts: reset changes, report failure, move on
- If git operations fail mid-commit: unstage, report error, don't leave broken state
- If you cannot find a specific professional through multiple searches: reduce count, leave a TODO comment
