# Data Enrichment

Domain knowledge for the enrich step: augmenting scraped or collected data with additional web lookups, validation, and normalization.

## Before Starting

1. Read `.robin/skills/data-enrichment/learnings.md` for past mistakes
2. Understand the input data schema and which fields need enrichment
3. Know the target output schema — what fields are required vs. optional
4. Check rate limits on any APIs you'll use for enrichment

## Core Methodology

### Enrichment Workflow

1. **Profile the input data.** Before enriching, understand what you have: how many records, which fields are populated, which are missing, what formats are used.

2. **Define enrichment targets.** For each missing or incomplete field, identify the source to fill it from (web search, API lookup, directory check, etc.).

3. **Enrich in batches.** Don't process one record at a time if you have hundreds. Batch lookups where possible to reduce API calls and time.

4. **Validate as you enrich.** Enrichment is also validation. If an enrichment lookup contradicts existing data, flag the conflict rather than silently overwriting.

5. **Normalize formats.** Phone numbers, addresses, URLs, dates — standardize them during enrichment so downstream steps don't have to.

### Validation Rules

**Phone numbers:**
- Must match the expected format for the region (US: `(XXX) XXX-XXXX`)
- Area code must match the geographic region of the record
- Verify against the entity's own website when possible

**URLs:**
- Must return a 2xx or 3xx status code
- Prefer HTTPS over HTTP — upgrade if the HTTPS version works
- Remove tracking parameters (utm_source, etc.)

**Addresses:**
- Must include street, city, state, and ZIP/postal code
- Verify county/state matches the expected geography
- Government office addresses should be for the correct jurisdiction

**Descriptions:**
- Must include at least one specific detail (name, year, credential, metric)
- Generic filler ("leading provider of X services") is not enrichment — it's padding
- Descriptions should differentiate this entity from similar ones

### Deduplication During Enrichment

- Match on the most stable identifier (email > URL > phone > name)
- When two records represent the same entity, merge them — keep the more complete data
- Log every merge decision for auditing

## Quality Checklist

- [ ] All required fields populated (or explicitly marked as unavailable)
- [ ] Phone area codes match geographic regions
- [ ] URLs return 2xx/3xx status codes
- [ ] No duplicate records in the enriched output
- [ ] Formats normalized (phones, dates, addresses consistent)
- [ ] Conflicts between scraped and enriched data flagged for review

## Common Mistakes to Avoid

1. **Enriching without validating existing data.** If the scraped data has a wrong phone number, enrichment should catch and fix it — not blindly add more fields around bad data.
2. **Using generic descriptions as enrichment.** "Provides services in the area" adds no value. Every enriched description must contain a verifiable fact.
3. **Ignoring geographic mismatches.** A record for a business in one city enriched with data from a different city is worse than unenriched. Always verify the geography matches.
4. **Over-enriching.** Not every field needs to be filled. If a field can't be reliably filled from available sources, leave it null rather than guessing.
5. **Skipping the before/after count.** Always report how many records were enriched, how many fields were filled, and how many remain incomplete.

## Output Format

```markdown
## Enrichment Report

Records processed: {total}
Fields enriched: {count} across {records} records
Validation failures: {count}
- {field}: {reason} ({record_id})

Conflicts found: {count}
- {record_id}: {field} scraped={old} enriched={new}

Remaining gaps: {count} records still missing required fields
```
