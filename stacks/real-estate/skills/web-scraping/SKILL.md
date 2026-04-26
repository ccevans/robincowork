# Web Scraping — Real Estate Leads & Data

Run multi-source real estate data scrapers for lead collection, attorney research, and market data gathering. Handles rate limiting, deduplication, state management, and reporting.

## Capabilities

### 1. Agent Lead Scraping
Scrape real estate agent data from brokerage directories:
- Agent name, email, phone, brokerage, city, state
- Deduplicate against existing CSV entries
- Rate-limited requests (respect robots.txt and API terms)
- Resume from last position via state file

### 2. Attorney Research Scraping
Scrape attorney data from bar association directories and legal databases:
- Firm name, attorney name, practice areas, phone, website
- Verify bar status through state bar directory
- Cross-reference with Avvo, Justia, Martindale-Hubbell
- Area code validation against expected regional codes

### 3. Market Data Collection
Gather real estate market data from public sources:
- Median sale prices by city/county
- Days on market trends
- Inventory levels
- Price-per-square-foot comparisons

## Execution Workflow

### Step 1: Pre-flight Check
1. Verify scraper script exists and dependencies are available
2. Check current state file to understand where the last run left off
3. Count existing records for the "before" baseline

### Step 2: Run the Scraper
Execute the scraper and capture both stdout and stderr.

**Important:**
- Scrapers are rate-limited and may take several minutes
- Do NOT timeout early — let it complete
- Do NOT modify the script or pass unexpected arguments
- Do NOT run the script multiple times in one session

### Step 3: Parse Output
From the script's output, extract:
- Starting state (existing record count)
- Per-source results (source, city, page, parsed count, new count)
- Final summary (total appended, or "no new records")
- Run totals (new records today, requests today)
- Errors (HTTP errors, fetch errors, missing content)

### Step 4: Post-run Validation
1. Count records after the run to confirm the delta
2. Verify state file was updated (check timestamp changed)
3. Spot-check 2-3 new entries for data quality

### Step 5: Report Summary

**Success format:**
```
SCRAPE_RUN_COMPLETE

Duration: {time}
Sources: {source names}
Cities scanned: {count} ({city names})
New records: {N}
Total records: {before} -> {after}
Requests: {R} of {limit}

Per-source breakdown:
- [{source}] {N} new from {cities_count} cities

Top cities:
- {City1}: {N1} new
- {City2}: {N2} new

Next resume: [{source}] city {idx}/{total}, page {P}
```

**Error format:**
```
SCRAPE_RUN_FAILED

Exit code: {code}
Error: {stderr}
State: {state json}
```

## Rate Limiting & Ethics

### Rules
1. **Respect robots.txt.** Check before scraping any domain.
2. **Rate limit all requests.** Maximum 1 request per second to any single domain.
3. **Daily request caps.** Set per-source daily limits and stop when reached.
4. **Identify as a bot.** Use a descriptive User-Agent string.
5. **Don't scrape behind authentication.** Only scrape publicly available directory pages.
6. **Cache responses.** Don't re-fetch pages you've already processed today.

### Error Recovery
- If the script is missing or dependencies unavailable: report BLOCKED
- If the script exits non-zero: capture stderr, report failure, do NOT retry
- If daily limits are hit: report success with `daily_limit_reached: true`
- Do NOT run the script multiple times in one session
- Do NOT modify the scraper script, CSV, or state file

## Deduplication Strategy

### Record Matching
Match on normalized email address (primary) or normalized name + city (secondary):
- Lowercase email, strip whitespace
- Normalize names: strip titles (Dr., Esq.), lowercase, collapse whitespace
- Match city names accounting for common variations (St. vs Saint, Ft. vs Fort)

### Conflict Resolution
When a duplicate is found with different data:
- Keep the most recent phone number
- Keep the most complete address
- Keep all practice areas (union, not replace)
- Log the merge for audit

## Attorney-Specific Scraping

### State Bar Directory Scraping
- Search by practice area + county/city
- Extract: name, bar number, admission date, office address, phone
- Verify status is "Active" or "Active — Good Standing"
- Note any disciplinary actions

### Verification Checklist
- [ ] Bar number exists and matches the named attorney
- [ ] Status is active (not suspended, disbarred, or retired)
- [ ] Office address is in or near the target city
- [ ] Phone area code matches the city's region
- [ ] Website URL is reachable

### Search Strategy
For finding attorneys by city and practice area:
1. State bar directory search (most authoritative)
2. Google: `"{city name}" "{practice area}" attorney site:avvo.com`
3. Google: `"{county name} county" "{practice area}" lawyer`
4. Justia lawyer directory filtered by city + practice area
5. Martindale-Hubbell directory filtered by location + area

## Output Data Quality

### Required Fields
- Name (firm or individual)
- Phone (with area code)
- City and state
- At least one: email, website URL, or physical address

### Optional but Valuable
- Years of experience or bar admission date
- Practice area specializations
- Ratings (Avvo, Martindale, Super Lawyers)
- Case counts or notable outcomes
- Professional accolades or board certifications

### Validation Rules
- Phone must have valid US area code format: (XXX) XXX-XXXX
- Email must match standard email regex
- URL must return 200/301/302 on HEAD request
- State must be valid 2-letter US state abbreviation
- No placeholder or obviously fake data ("John Doe", "test@test.com")
