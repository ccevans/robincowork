# Web Scraping

Domain knowledge for the scrape step: extracting structured data from web sources including directories, listings, profiles, and public databases.

## Before Starting

1. Read `.robin/skills/web-scraping/learnings.md` for past mistakes
2. Confirm the target sources are accessible (check robots.txt, rate limits)
3. Understand the expected output schema (CSV columns, JSON shape, etc.)
4. Check if a state file exists from a previous run to resume from

## Core Methodology

### Scraping Workflow

1. **Pre-flight check.** Verify all tools are available (runtime, browser if needed, API keys). Count existing data rows for a "before" baseline.

2. **Check state.** If the scraper maintains a state file (last page, last source, daily limits), read it to understand where to resume.

3. **Execute the scraper.** Run the scraping script and capture both stdout and stderr. Do NOT modify the script — run it as-is unless the brief explicitly says otherwise.

4. **Parse output.** Extract metrics from the script's output: items found, items new (after dedup), errors, rate limit status.

5. **Post-run validation.** Count output rows after the run. Verify the delta matches what the script reported. Check that the state file was updated.

6. **Report results.** Compose a summary with before/after counts, new items, errors, and next resume point.

### Rate Limiting

- **Respect rate limits.** If a source allows 200 requests/hour, do not exceed it. Better to run more frequently at lower volume than to get blocked.
- **Add delays between requests.** Even without explicit rate limits, 1-2 seconds between requests is good practice.
- **Track daily totals.** Many sources have daily caps. The scraper should track cumulative requests and stop when approaching the limit.

### Deduplication

- **Deduplicate on a stable identifier.** Email addresses, URLs, or official ID numbers are better dedup keys than names (names have spelling variations).
- **Check dedup before appending.** Never append raw scraped data to the output file. Always check against existing entries first.
- **Log dedup decisions.** When a record is skipped as a duplicate, log it. This helps diagnose issues where "no new data" might actually mean a bug.

### Multi-Source Scraping

When scraping from multiple sources:
- Process one source at a time to isolate errors
- Track per-source metrics (new items, errors, pages scraped)
- If one source fails, continue with the others — don't abort the entire run
- Merge results at the end, deduplicating across sources

### Headless Browser Scraping

Some sources require JavaScript rendering:
- Use headless Chrome/Chromium with stealth settings to avoid bot detection
- Set realistic viewport sizes and user agents
- Allow extra time — headless browser scraping is 5-10x slower than HTTP
- Don't kill browser processes launched by the scraper — let them close naturally

## Quality Checklist

- [ ] Pre-flight checks passed (tools available, state file read)
- [ ] Rate limits respected (requests within daily/hourly caps)
- [ ] Output row count delta matches script's reported new items
- [ ] State file updated after the run
- [ ] No duplicate entries in the output file
- [ ] Errors captured and reported (not silently swallowed)

## Common Mistakes to Avoid

1. **Modifying the scraper script mid-run.** If the script needs changes, make them between runs, not during. Mid-run modifications cause data inconsistencies.
2. **Running the scraper multiple times in one session.** Unless the script is designed for it, running twice can cause duplicate data or exceed rate limits.
3. **Ignoring daily limits.** "No new data" after hitting a daily limit is normal behavior, not a failure. Report it correctly.
4. **Not capturing stderr.** Scraper errors often go to stderr. Capture both streams to get the full picture.
5. **Pushing raw scraped data to production.** Scraped data needs enrichment and validation before it's production-ready.

## Output Format

```
SCRAPE_RUN_COMPLETE

Duration: {time}
Sources: {source_names}
Items scanned: {count}
New items: {N} ({per_source_breakdown})
Output rows: {before} -> {after}
Requests: {R} of {limit}
Errors: {count} ({details})
Next resume: {source} item {idx}/{total}
```
